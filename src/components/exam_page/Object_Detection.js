import React from "react";
import swal from 'sweetalert';
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";
import "./Detections.css";
import * as faceapi from '@vladmandic/face-api';
 
export default class Detection extends React.Component {
  videoRef = React.createRef();
  canvasRef = React.createRef();
 
  constructor(props) {
    super(props);
    this.state = {count: 0};
    this.identityFrame = 0;
    this.mismatchConsecutive = 0;
    this.faceApiReady = false;
    // Smoothing counters to reduce false alerts
    this.noPersonConsecutive = 0;
    this.multiConsecutive = 0;
  }
 
  async componentDidMount() {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const webCamPromise = navigator.mediaDevices
        .getUserMedia({
          audio: false,
          video: {
            facingMode: "user",
            // Let the browser choose appropriate resolution; we scale overlay dynamically
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        })
        .then(stream => {
          window.stream = stream;
          const videoEl = this.videoRef.current;
          videoEl.srcObject = stream;
          return new Promise((resolve) => {
            videoEl.onloadedmetadata = () => {
              // Ensure video plays so clientWidth/clientHeight are available
              videoEl.play();
              // Initialize canvas size once metadata is ready
              this.handleResize();
              resolve();
            };
          });
        });
      const modelPromise = cocoSsd.load();
 
      const faceApiPromise = Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/'),
        faceapi.nets.faceLandmark68Net.loadFromUri('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/'),
        faceapi.nets.faceRecognitionNet.loadFromUri('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/'),
      ]).then(() => { this.faceApiReady = true; }).catch((err) => { console.error('face-api load failed', err); });
 
      Promise.all([modelPromise, webCamPromise, faceApiPromise])
        .then(values => {
          this.detectFrame(this.videoRef.current, values[0]);
        })
        .catch(error => {
          console.error(error);
        });
 
      // Keep canvas matched on window resizes
      window.addEventListener('resize', this.handleResize);
    }
  }
 
  detectFrame = async (video, model) => {
    const predictions = await model.detect(video);
 
    if (this.canvasRef.current) {
      this.renderPredictions(predictions);
 
      // Identity verification every N frames, if baseline provided and models ready
      this.identityFrame++;
      const every = 20;
      const baseline = this.props.BaselineDescriptor;
      const baselineReady = Array.isArray(baseline) && baseline.length >= 64;
      if (this.faceApiReady && baselineReady && (this.identityFrame % every === 0)) {
        try {
          const det = await faceapi
            .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
            .withFaceLandmarks()
            .withFaceDescriptor();
          if (det && det.descriptor) {
            const current = Array.from(det.descriptor);
            const threshold = 0.55;
            const dist = Math.sqrt(current.reduce((sum, v, i) => sum + Math.pow(v - (baseline[i] || 0), 2), 0));
            if (dist > threshold) {
              this.mismatchConsecutive += 1;
              if (this.mismatchConsecutive >= 2) {
                swal('Identity Mismatch', `Face does not match baseline (distance: ${dist.toFixed(3)}).`, 'error');
                if (typeof this.props.IdentityMismatch === 'function') this.props.IdentityMismatch(dist);
                this.mismatchConsecutive = 0;
              }
            } else {
              this.mismatchConsecutive = 0;
            }
          }
        } catch (err) {
          // ignore intermittent errors
          // console.warn('identity check error', err);
        }
      }
 
      requestAnimationFrame(() => {
        this.detectFrame(video, model);
      });
    } else {
      return false;
    }
  };
 
  renderPredictions = predictions => {
    const videoEl = this.videoRef.current;
    const canvasEl = this.canvasRef.current;
    const ctx = canvasEl.getContext("2d");
 
    // Sync canvas size to displayed video size for perfect overlay
    const displayW = videoEl.clientWidth || videoEl.videoWidth || 800;
    const displayH = videoEl.clientHeight || videoEl.videoHeight || 400;
    canvasEl.width = displayW;
    canvasEl.height = displayH;
 
    ctx.clearRect(0, 0, displayW, displayH);
    ctx.font = "16px sans-serif";
    ctx.textBaseline = "top";
 
    // Scale prediction coords from source video pixels to displayed pixels
    const srcW = videoEl.videoWidth || displayW;
    const srcH = videoEl.videoHeight || displayH;
    const scaleX = displayW / srcW;
    const scaleY = displayH / srcH;
 
    // Utility: IoU between two bbox arrays [x, y, w, h]
    const iou = (a, b) => {
      const ax2 = a[0] + a[2];
      const ay2 = a[1] + a[3];
      const bx2 = b[0] + b[2];
      const by2 = b[1] + b[3];
      const x1 = Math.max(a[0], b[0]);
      const y1 = Math.max(a[1], b[1]);
      const x2 = Math.min(ax2, bx2);
      const y2 = Math.min(ay2, by2);
      const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
      const union = a[2] * a[3] + b[2] * b[3] - inter;
      return union === 0 ? 0 : inter / union;
    };
 
    // Filter person detections by score and minimum area, then apply NMS
    const minAreaFrac = 0.03; // ignore tiny person boxes
    const minArea = srcW * srcH * minAreaFrac;
    const personDetections = predictions
      .filter(p => p.class === 'person' && (p.score ?? 0) >= 0.5)
      .filter(p => (p.bbox[2] * p.bbox[3]) >= minArea);
    // NMS to dedupe overlapping boxes that often appear as multiple for one person
    const sorted = [...personDetections].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    const kept = [];
    for (const det of sorted) {
      if (!kept.some(k => iou(k.bbox, det.bbox) >= 0.5)) {
        kept.push(det);
      }
    }
 
    predictions.forEach(prediction => {
      const x = prediction.bbox[0] * scaleX;
      const y = prediction.bbox[1] * scaleY;
      const width = prediction.bbox[2] * scaleX;
      const height = prediction.bbox[3] * scaleY;
      const drawX = displayW - x - width; // mirror horizontally to match flipped video
      ctx.strokeStyle = "#00FFFF";
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, y, width, height);
      ctx.fillStyle = "#00FFFF";
      const textWidth = ctx.measureText(prediction.class).width;
      const textHeight = parseInt("16px sans-serif", 10);
      const labelX = displayW - x - (textWidth + 8);
      ctx.fillRect(labelX, y, textWidth + 8, textHeight + 8);
    });
 
    predictions.forEach(prediction => {
      const x = prediction.bbox[0] * scaleX;
      const y = prediction.bbox[1] * scaleY;
      const textWidth = ctx.measureText(prediction.class).width;
      const labelX = displayW - x - (textWidth + 8);
      ctx.fillStyle = "#000000";
      if (prediction.class === "person" || prediction.class === "cell phone" || prediction.class === "book" || prediction.class === "laptop") {
        ctx.fillText(prediction.class, labelX + 4, y + 4);
      }
    });
 
    // Count faces using filtered & deduped person detections
    let faces = kept.length;
    if (faces === 0) {
      // Use consecutive frames to avoid flicker; reuse existing count state for legacy behavior
      if (this.state.count < 50) {
        this.setState(prevState => ({ count: prevState.count + 1 }));
      } else {
        this.setState({ count: 0 });
        swal("Face Not Visible", "Action has been Recorded", "error");
        if (typeof this.props.FaceNotVisible === 'function') this.props.FaceNotVisible();
      }
    } else {
      // Reset not-visible counter when at least one valid person is present
      if (this.state.count !== 0) this.setState({ count: 0 });
    }
 
    for (let i = 0; i < predictions.length; i++) {
      if (predictions[i].class === "cell phone") {
        this.props.MobilePhone();
        swal("Cell Phone Detected", "Action has been Recorded", "error");
      } else if (predictions[i].class === "book" || predictions[i].class === "laptop") {
        this.props.ProhibitedObject();
        swal("Prohibited Object Detected", "Action has been Recorded", "error");
      } else if (predictions[i].class === "person") {
        // already counted via filtered set; keep drawing labels as-is
      }
    }
    // Smooth multiple-face alert to avoid brief false positives
    if (faces > 1) {
      this.multiConsecutive += 1;
      if (this.multiConsecutive >= 3) {
        if (typeof this.props.MultipleFacesVisible === 'function') this.props.MultipleFacesVisible();
        swal(faces.toString()+" people detected", "Action has been recorded", "error");
        this.multiConsecutive = 0;
      }
    } else {
      this.multiConsecutive = 0;
    }
  };
 
  render() {
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <video
          className="size"
          autoPlay
          playsInline
          muted
          ref={this.videoRef}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', transformOrigin: 'center' }}
        />
        <canvas
          className="size"
          ref={this.canvasRef}
          style={{ pointerEvents: 'none' }}
        />
        {/* Render any nested monitoring components (e.g., VoiceDetection) as a non-interactive overlay */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {this.props.children}
        </div>
      </div>
    );
  }
 
  handleResize = () => {
    const videoEl = this.videoRef.current;
    const canvasEl = this.canvasRef.current;
    if (!videoEl || !canvasEl) return;
    const displayW = videoEl.clientWidth || videoEl.videoWidth || 800;
    const displayH = videoEl.clientHeight || videoEl.videoHeight || 400;
    canvasEl.width = displayW;
    canvasEl.height = displayH;
  }
 
  /**
   * ComponentWillUnmount runs when the component is about to be destroyed
   * Stop all camera tracks to release the camera
   */
  componentWillUnmount() {
    // Stop all tracks of the camera stream
    if (window.stream) {
      window.stream.getTracks().forEach(track => {
        track.stop();
      });
      window.stream = null;
    }
    window.removeEventListener('resize', this.handleResize);
  }
}