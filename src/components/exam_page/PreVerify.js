import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import swal from 'sweetalert';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';
import * as faceapi from '@vladmandic/face-api';

function PreVerify() {
  const navigate = useNavigate();
  const location = useLocation();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const snapCanvasRef = useRef(null);
  const modelRef = useRef(null);
  const rafIdRef = useRef(null);
  const streamRef = useRef(null);
  const faceApiReadyRef = useRef(false);
  const detectionActiveRef = useRef(true);

  const [personsCount, setPersonsCount] = useState(0);
  const [hasProhibited, setHasProhibited] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [stableGoodFrames, setStableGoodFrames] = useState(0);
  const [verificationPassed, setVerificationPassed] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [faceDescriptor, setFaceDescriptor] = useState(null);

  const GOOD_FRAMES_REQUIRED = 20;

  useEffect(() => {
    if (!location.state?.exam_code || !location.state?.student_name) return;

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user', width: 800, height: 400 }
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await new Promise((resolve) => {
            if (!videoRef.current) return resolve();
            const v = videoRef.current;
            const done = () => resolve();
            v.addEventListener('loadedmetadata', done, { once: true });
            v.addEventListener('loadeddata', done, { once: true });
          });
          try { await videoRef.current.play(); } catch (_) {}
        }

        modelRef.current = await cocoSsd.load();
        detectLoop();
      } catch (err) {
        console.error('Camera/model init failed:', err);
        setCameraError('Camera access is required. Please allow camera permission.');
        swal('Camera Error', 'Please allow camera permission and retry.', 'error');
      }
    };

    start();

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const detectLoop = async () => {
    if (!videoRef.current || !modelRef.current) return;
    if (!detectionActiveRef.current) return;
    if (snapshot || verificationPassed) {
      detectionActiveRef.current = false;
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      return;
    }

    const video = videoRef.current;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) {
      rafIdRef.current = requestAnimationFrame(detectLoop);
      return;
    }

    let preds = [];
    try {
      preds = await modelRef.current.detect(video);
    } catch (err) {
      console.warn('coco-ssd detect failed, retrying next frame', err);
      rafIdRef.current = requestAnimationFrame(detectLoop);
      return;
    }

    renderPredictions(preds);

    // Evaluate conditions
    let persons = 0;
    let prohibited = false;
    for (let i = 0; i < preds.length; i++) {
      const cls = preds[i].class;
      if (cls === 'person') persons += 1;
      if (cls === 'cell phone' || cls === 'book' || cls === 'laptop') prohibited = true;
    }

    setPersonsCount(persons);
    setHasProhibited(prohibited);

    const goodFrame = persons === 1 && !prohibited;
    setStableGoodFrames(prev => {
      if (!goodFrame) return 0;
      if (verificationPassed) return GOOD_FRAMES_REQUIRED;
      const next = prev + 1;
      return next > GOOD_FRAMES_REQUIRED ? GOOD_FRAMES_REQUIRED : next;
    });

    // Trigger alerting similar to exam page when bad conditions appear
    if (!goodFrame && detectionActiveRef.current) {
      if (persons > 1) {
        swal(`${persons} people detected`, 'Please ensure only you are in frame.', 'error');
      } else if (persons === 0) {
        // Low-frequency alert when face not visible
        swal('Face Not Visible', 'Please keep your face in view.', 'error');
      }
      if (prohibited) {
        swal('Prohibited Object Detected', 'Remove phones/books/laptops from view.', 'error');
      }
    }

    // Continue detection loop
    rafIdRef.current = requestAnimationFrame(detectLoop);
  };

  const renderPredictions = (predictions) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current || !videoRef.current) return;
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.font = '16px sans-serif';
    ctx.textBaseline = 'top';

    predictions.forEach(prediction => {
      const [x, y, w, h] = prediction.bbox;
      const mx = ctx.canvas.width - x - w;
      ctx.strokeStyle = '#00FFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(mx, y, w, h);
      const label = prediction.class;
      ctx.fillStyle = '#00FFFF';
      const tw = ctx.measureText(label).width;
      const th = parseInt('16px sans-serif', 10);
      ctx.fillRect(mx, y, tw + 8, th + 8);
      ctx.fillStyle = '#000000';
      if (label === 'person' || label === 'cell phone' || label === 'book' || label === 'laptop') {
        ctx.fillText(label, mx, y);
      }
    });
  };

  const captureSnapshot = () => {
    const video = videoRef.current;
    const canvas = snapCanvasRef.current;
    if (!video || !canvas) return;
    const w = video.videoWidth || 800;
    const h = video.videoHeight || 400;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    setSnapshot(dataUrl);
  };

const ensureFaceApiModels = async () => {
  if (faceApiReadyRef.current) return;
  try {
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/'),
      faceapi.nets.faceLandmark68Net.loadFromUri('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/'),
      faceapi.nets.faceRecognitionNet.loadFromUri('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/'),
    ]);
    faceApiReadyRef.current = true;
  } catch (err) {
    console.error('face-api model load failed', err);
  }
};

const computeFaceDescriptorFromVideo = async () => {
  if (!videoRef.current || !faceApiReadyRef.current) return null;
  try {
    const det = await faceapi
      .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
      .withFaceLandmarks()
      .withFaceDescriptor();
    if (det && det.descriptor) {
      const arr = Array.from(det.descriptor);
      setFaceDescriptor(arr);
      return arr;
    }
  } catch (err) {
    console.warn('face descriptor compute failed', err);
  }
  return null;
};

  // Ensure verification flips once threshold reached, avoiding stale closure issues
  useEffect(() => {
    if (!verificationPassed && stableGoodFrames >= GOOD_FRAMES_REQUIRED) {
      captureSnapshot();
      (async () => {
        await ensureFaceApiModels();
        await computeFaceDescriptorFromVideo();
        setVerificationPassed(true);
      })();
      swal({
        title: 'Verification Complete',
        text: 'Face present, single person, no prohibited objects detected.',
        icon: 'success',
        buttons: false,
        timer: 1200
      });
    }
  }, [stableGoodFrames, verificationPassed]);

  useEffect(() => {
    if (snapshot || verificationPassed) {
      detectionActiveRef.current = false;
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }, [snapshot, verificationPassed]);

  const handleProceed = async () => {
    if (!verificationPassed || !snapshot) {
      swal('Verification Pending', 'Complete camera verification to proceed.', 'warning');
      return;
    }
    if (!faceDescriptor) {
      await ensureFaceApiModels();
      const desc = await computeFaceDescriptorFromVideo();
      if (!desc) {
        swal('Identity Baseline Missing', 'Hold steady; we need your face baseline before proceeding.', 'warning');
        return;
      }
    }
    const state = {
      ...location.state,
      preverify_snapshot: snapshot,
    preverify_face_descriptor: faceDescriptor,
    };
    navigate('/test', { state });
  };

  const handleCancel = () => {
    navigate('/dashboard');
  };

  if (!location.state?.exam_code || !location.state?.student_name) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #000000 100%)',
      minHeight: '100vh',
      padding: '80px 20px 20px',
      display: 'grid',
      gridTemplateColumns: '1fr',
      gridTemplateRows: 'auto auto 1fr auto',
      gap: '20px'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: '15px',
        padding: '20px',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
        border: '1px solid rgba(0, 0, 0, 0.1)'
      }}>
        <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>Pre-Exam Camera Verification</h2>
        <p style={{ margin: '8px 0 0 0', color: '#666666' }}>
          Align your face in the camera. Ensure only you are in frame and remove any prohibited objects (phone, book, laptop).
        </p>
        {cameraError && (
          <div style={{ color: '#ff4757', marginTop: '8px' }}>{cameraError}</div>
        )}
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: '15px',
        padding: '20px',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        position: 'relative'
      }}>
        <div style={{ position: 'relative', width: 800, height: 400, margin: '0 auto' }}>
          <video
            autoPlay
            playsInline
            muted
            ref={videoRef}
            width={800}
            height={400}
            style={{ position: 'absolute', top: 0, left: 0, transform: 'scaleX(-1)', transformOrigin: 'center' }}
          />
          <canvas
             ref={canvasRef}
             width={800}
             height={400}
             style={{ position: 'absolute', top: 0, left: 0 }}
           />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '16px' }}>
          <span style={{
            padding: '6px 12px', borderRadius: '9999px', fontSize: '12px', fontWeight: 700,
            background: personsCount === 1 ? '#00d4aa' : '#ff6b6b', color: 'white'
          }}>
            Persons in frame: {personsCount}
          </span>
          <span style={{
            padding: '6px 12px', borderRadius: '9999px', fontSize: '12px', fontWeight: 700,
            background: hasProhibited ? '#ff6b6b' : '#00d4aa', color: 'white'
          }}>
            Prohibited objects: {hasProhibited ? 'Yes' : 'No'}
          </span>
          <span style={{
            padding: '6px 12px', borderRadius: '9999px', fontSize: '12px', fontWeight: 700,
            background: verificationPassed ? '#00d4aa' : '#ffa726', color: 'white'
          }}>
            Status: {verificationPassed ? 'Verified' : `Verifying (${stableGoodFrames}/${GOOD_FRAMES_REQUIRED})`}
          </span>
          <span style={{
            padding: '6px 12px', borderRadius: '9999px', fontSize: '12px', fontWeight: 700,
            background: faceDescriptor ? '#00d4aa' : '#ffa726', color: 'white'
          }}>
            Identity baseline: {faceDescriptor ? 'Ready' : 'Not set'}
          </span>
        </div>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: '15px',
        padding: '20px',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
        border: '1px solid rgba(0, 0, 0, 0.1)'
      }}>
        <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Snapshot</h4>
        <p style={{ marginTop: '8px', color: '#666666' }}>We capture a snapshot once verification passes.</p>
        {snapshot ? (
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 300px' }}>
              <img src={snapshot} alt="snapshot-mirrored" style={{ maxWidth: '100%', borderRadius: '8px', border: '1px solid #eee', transform: 'scaleX(-1)', transformOrigin: 'center' }} />
            </div>
          </div>
        ) : (
          <div style={{ color: '#9ca3af' }}>No snapshot yet.</div>
        )}
        <canvas ref={snapCanvasRef} style={{ display: 'none' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
        <button
          type="button"
          onClick={handleCancel}
          style={{
            background: 'linear-gradient(45deg, #ff6b6b, #ffa726)',
            color: 'white', border: 'none', borderRadius: '10px', padding: '10px 20px',
            fontSize: '14px', fontWeight: 600, cursor: 'pointer'
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleProceed}
          disabled={!verificationPassed || !faceDescriptor}
          style={{
            opacity: verificationPassed && faceDescriptor ? 1 : 0.6,
            background: 'linear-gradient(45deg, #000000, #2d2d2d)',
            color: 'white', border: 'none', borderRadius: '10px', padding: '10px 20px',
            fontSize: '14px', fontWeight: 600, cursor: verificationPassed && faceDescriptor ? 'pointer' : 'not-allowed'
          }}
        >
          Proceed to Exam
        </button>
      </div>
    </div>
  );
}

export default PreVerify;