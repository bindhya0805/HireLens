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
  }

  async componentDidMount() {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const webCamPromise = navigator.mediaDevices
        .getUserMedia({
          audio: false,
          video: {
            facingMode: "user",
            width: 800,
            height: 400
          }
        })
        .then(stream => {
          window.stream = stream;
          this.videoRef.current.srcObject = stream;
          return new Promise((resolve, reject) => {
            this.videoRef.current.onloadedmetadata = () => {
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
    const ctx = this.canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.font = "16px sans-serif";
    ctx.textBaseline = "top";
    predictions.forEach(prediction => {

      const x = prediction.bbox[0];
      const y = prediction.bbox[1];
      const width = prediction.bbox[2];
      const height = prediction.bbox[3];
      // Draw the bounding box.
      ctx.strokeStyle = "#00FFFF";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, width, height);
      // Draw the label background.
      ctx.fillStyle = "#00FFFF";
      const textWidth = ctx.measureText(prediction.class).width;
      const textHeight = parseInt("16px sans-serif", 10); // base 10
      ctx.fillRect(x, y, textWidth + 8, textHeight + 8);
      
    });

    // Looping over all predictions and drawing text (prediction class)
    predictions.forEach(prediction => {
      const x = prediction.bbox[0];
      const y = prediction.bbox[1];
      
      ctx.fillStyle = "#000000";

      // Draw the text last to ensure it's on top.
      if (prediction.class === "person" || prediction.class === "cell phone" || prediction.class === "book" || prediction.class === "laptop") {
        ctx.fillText(prediction.class, x, y);
      }
    });
    
    var faces = 0;
      // if face is not visible till 50 consecutive frames, student is
      // not in front of the computer, throw an error
      if (predictions.length === 0 && this.state.count < 50) {
        this.setState(prevState => ({ count: prevState.count + 1 }));
      }
      else if (predictions.length === 0) {
        this.setState({ count: 0 });
        swal("Face Not Visible", "Action has been Recorded", "error");
        this.props.FaceNotVisible();
      }

      // loop over all predictions and check if mobile phone, book, laptop or multiple
      // people are there in the frame 
      for (let i = 0; i < predictions.length; i++) {

        if (predictions[i].class === "cell phone") {
          this.props.MobilePhone();
          swal("Cell Phone Detected", "Action has been Recorded", "error");
          
        }

        else if (predictions[i].class === "book" || predictions[i].class === "laptop") {
          this.props.ProhibitedObject();
          swal("Prohibited Object Detected", "Action has been Recorded", "error");
          
        }
        
        else if (predictions[i].class === "person") {
          faces += 1;
          this.setState({ count: 0 });
        }

      }
      if(faces > 1){
        this.props.MultipleFacesVisible();
        swal(faces.toString()+" people detected", "Action has been recorded", "error");
      }

  };

  render() {
    return (
      <div>
        <video
          className="size"
          autoPlay
          playsInline
          muted
          ref={this.videoRef}
          width= "100%"
          height= "100%"
        />
        <canvas
          className="size"
          ref={this.canvasRef}
          width="800"
          height="400"
        />
      </div>
    );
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
  }
}
