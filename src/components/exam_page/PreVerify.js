import { useEffect, useRef, useState } from 'react';
import { TiCamera } from "react-icons/ti";
import { GrPowerReset } from "react-icons/gr";
import { IoMdCheckmarkCircleOutline } from "react-icons/io";
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import swal from 'sweetalert';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';
import * as faceapi from '@vladmandic/face-api';
import { Typography } from '@mui/material';
import VoiceDetection from './VoiceDetection';
 
const PreVerify = () => {
  const navigate = useNavigate();
  const location = useLocation();
 
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const snapCanvasRef = useRef(document.createElement('canvas'));
  const modelRef = useRef(null);
  const rafIdRef = useRef(null);
  const streamRef = useRef(null);
  const faceApiReadyRef = useRef(false);
  const detectionActiveRef = useRef(true);
 
  const [isRetaking, setIsRetaking] = useState(false);
  const [personsCount, setPersonsCount] = useState(0);
  const [hasProhibited, setHasProhibited] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [stableGoodFrames, setStableGoodFrames] = useState(0);
  const [canCapture, setCanCapture] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [faceDescriptor, setFaceDescriptor] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [preExamSpeech, setPreExamSpeech] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [calibratedBaseline, setCalibratedBaseline] = useState(null);
  const preExamSpeechRef = useRef(false);
  const [preExamEnv, setPreExamEnv] = useState('checking');
  const preExamEnvRef = useRef('checking');
  const quietStartTsRef = useRef(null);
  const quietGateTimerRef = useRef(null);
  const QUIET_REQUIRED_MS = 3000;
  const NOISE_GRACE_MS = 600;
  const passedQuietOnceRef = useRef(false);
  const stickyUntilRef = useRef(null);
  const STICKY_MS = 5000;
  const [quietCountdownMs, setQuietCountdownMs] = useState(null);
  const [quietAchieved, setQuietAchieved] = useState(false);
  const notQuietSinceRef = useRef(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const isCapturingRef = useRef(false);
  const isRetakingRef = useRef(false);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const GOOD_FRAMES_REQUIRED = 20;

  useEffect(() => {
    preExamSpeechRef.current = preExamSpeech;
  }, [preExamSpeech]);

  useEffect(() => {
    preExamEnvRef.current = preExamEnv;
  }, [preExamEnv]);

  useEffect(() => {
    if (quietGateTimerRef.current) {
      clearInterval(quietGateTimerRef.current);
      quietGateTimerRef.current = null;
    }
    setQuietAchieved(false);
    setQuietCountdownMs(QUIET_REQUIRED_MS);
    quietStartTsRef.current = null;
    stickyUntilRef.current = null;
    passedQuietOnceRef.current = false;

    quietGateTimerRef.current = setInterval(() => {
      const env = preExamEnvRef.current;
      const now = Date.now();
      const isQuiet = env === 'quiet';

      if (!isQuiet) {
        if (!notQuietSinceRef.current) notQuietSinceRef.current = now;
        const nonQuietElapsed = now - notQuietSinceRef.current;

        const withinSticky = passedQuietOnceRef.current && stickyUntilRef.current && now <= stickyUntilRef.current;
        const shouldReset = !withinSticky && (env === 'speech' || nonQuietElapsed >= NOISE_GRACE_MS);
        if (shouldReset) {
          quietStartTsRef.current = null;
          setQuietAchieved(false);
        }

        const remainingWhileNoisy = quietStartTsRef.current
          ? Math.max(0, QUIET_REQUIRED_MS - (now - quietStartTsRef.current))
          : QUIET_REQUIRED_MS;
        setQuietCountdownMs(remainingWhileNoisy);
        return;
      }

      notQuietSinceRef.current = null;

      if (!quietStartTsRef.current) quietStartTsRef.current = now;
      const elapsed = now - quietStartTsRef.current;
      const remaining = Math.max(0, QUIET_REQUIRED_MS - elapsed);
      setQuietCountdownMs(remaining);
      if (elapsed >= QUIET_REQUIRED_MS) {
        setQuietAchieved(true);
        if (!passedQuietOnceRef.current) {
          passedQuietOnceRef.current = true;
          stickyUntilRef.current = now + STICKY_MS;
        } else {
          stickyUntilRef.current = now + STICKY_MS;
        }
      }
    }, 250);

    return () => {
      if (quietGateTimerRef.current) {
        clearInterval(quietGateTimerRef.current);
        quietGateTimerRef.current = null;
      }
      setQuietCountdownMs(null);
    };
  }, []);
 
  useEffect(() => {
    if (!location.state?.exam_code || !location.state?.student_name) return;
 
    const start = async () => {
      try {
        setIsModelLoading(true);
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
        });
        streamRef.current = stream;
       
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
         
          await new Promise((resolve, reject) => {
            if (!videoRef.current) return resolve();
            const timeout = setTimeout(() => reject(new Error('Video load timeout')), 5000);
           
            const handleLoad = () => {
              clearTimeout(timeout);
              resolve();
            };
           
            videoRef.current.addEventListener('loadedmetadata', handleLoad, { once: true });
            videoRef.current.addEventListener('loadeddata', handleLoad, { once: true });
          });
         
          try {
            await videoRef.current.play();
          } catch (err) {
            console.warn('❌ Video play error:', err);
          }
        }
 
        modelRef.current = await cocoSsd.load();
        await ensureFaceApiModels();
        setIsModelLoading(false);        
        detectLoop();
      } catch (err) {
        setIsModelLoading(false);
        setCameraError('Camera access is required. Please allow camera permission.');
        swal('Camera Error', 'Please allow camera permission and retry.', 'error');
      }
    };
 
    start();
 
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
 
  useEffect(() => {
    if (stableGoodFrames >= GOOD_FRAMES_REQUIRED && !snapshot) {
      setCanCapture(true);
    } else {
      setCanCapture(false);
    }
  }, [stableGoodFrames, snapshot]);
 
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
      swal('Error', 'Failed to load face detection models. Please refresh the page.', 'error');
    }
  };
 
  const detectLoop = async () => {
    if (!detectionActiveRef.current) {
      return;
    }
 
    if (!videoRef.current || !modelRef.current) {
      rafIdRef.current = requestAnimationFrame(detectLoop);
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
      console.warn('⚠️ coco-ssd detect failed, retrying next frame', err);
      rafIdRef.current = requestAnimationFrame(detectLoop);
      return;
    }
 
    renderPredictions(preds);
 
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
      const next = prev + 1;
      return next > GOOD_FRAMES_REQUIRED ? GOOD_FRAMES_REQUIRED : next;
    });
 
    rafIdRef.current = requestAnimationFrame(detectLoop);
  };
 
  const renderPredictions = (predictions) => {
    const videoEl = videoRef.current;
    const canvasEl = canvasRef.current;
    const ctx = canvasEl?.getContext('2d');
   
    if (!ctx || !canvasEl || !videoEl) return;
 
    const displayW = videoEl.clientWidth || videoEl.videoWidth || 800;
    const displayH = videoEl.clientHeight || videoEl.videoHeight || 400;
   
    canvasEl.width = displayW;
    canvasEl.height = displayH;
    ctx.clearRect(0, 0, displayW, displayH);
    ctx.font = '16px sans-serif';
    ctx.textBaseline = 'top';
 
    const srcW = videoEl.videoWidth || displayW;
    const srcH = videoEl.videoHeight || displayH;
    const scaleX = displayW / srcW;
    const scaleY = displayH / srcH;
 
    predictions.forEach(prediction => {
      const [x0, y0, w0, h0] = prediction.bbox;
      const x = x0 * scaleX;
      const y = y0 * scaleY;
      const w = w0 * scaleX;
      const h = h0 * scaleY;
      const mx = displayW - x - w;
     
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
        ctx.fillText(label, mx + 4, y + 4);
      }
    });
  };
 
  const captureSnapshot = () => {
    const video = videoRef.current;
    const canvas = snapCanvasRef.current;
   
    if (!video || !canvas) {
      return null;
    }
   
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
   
    canvas.width = w;
    canvas.height = h;
   
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }
   
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    setSnapshot(dataUrl);
    return dataUrl;
  };
 
  const computeFaceDescriptorFromVideo = async () => {
    if (!videoRef.current) {
      console.warn('⚠️ Video not ready');
      return null;
    }
   
    if (!faceApiReadyRef.current) {
      console.warn('⚠️ Face-api not ready');
      return null;
    }
   
    const maxRetries = 3;
    let attempts = 0;

    while (attempts < maxRetries) {
      try {
        const det = await faceapi
          .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({
            inputSize: 416,
            scoreThreshold: 0.3
          }))
          .withFaceLandmarks()
          .withFaceDescriptor();
      
        if (det && det.descriptor) {
          const arr = Array.from(det.descriptor);
          setFaceDescriptor(arr);
          return arr;
        } else {
          console.warn(`⚠️ No face detected for descriptor (attempt ${attempts + 1}/${maxRetries})`);
        }
      } catch (err) {
        console.warn(`❌ Face descriptor compute failed (attempt ${attempts + 1}/${maxRetries})`, err);
      }
      
      attempts++;
      if (attempts < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    
    return null;
  };
 
  const handleCaptureClick = async () => {
    if (!canCapture || isCapturingRef.current) {
      if (!isCapturingRef.current) {
        swal('Verification Incomplete', 'Please ensure single person, face visible, and no prohibited objects.', 'warning');
      }
      return;
    }
   
    try {
      isCapturingRef.current = true;
      setIsCapturing(true);
      await new Promise(resolve => setTimeout(resolve, 50));
      const descriptor = await computeFaceDescriptorFromVideo();
      if (!descriptor) {
        swal('Face Detection Failed', 'Could not detect your face. Please ensure your face is clearly visible and try again.', 'error');
        return;
      }
    
      const capturedImage = captureSnapshot();
    
      if (!capturedImage) {
        swal('Capture Failed', 'Failed to capture image. Please try again.', 'error');
        return;
      }
    
      detectionActiveRef.current = false;
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      }
    
      swal({
        title: 'Photo Captured',
        text: 'Identity verification complete.',
        icon: 'success',
        buttons: false,
        timer: 1500
      });
    } catch (err) {
      console.error('Capture error:', err);
      swal('Error', 'An unexpected error occurred during capture. Please try again.', 'error');
    } finally {
      setIsCapturing(false);
      isCapturingRef.current = false;
    }
  };
 
  const handleRetake = async () => {
    if (isRetakingRef.current) return;
    isRetakingRef.current = true;
    setIsRetaking(true);
 
    try {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
 
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }
 
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => {
          track.stop();
        });
        streamRef.current = null;
      }
 
      setSnapshot(null);
      setFaceDescriptor(null);
      setConfirmed(false);
      setStableGoodFrames(0);
      setCanCapture(false);
      setPersonsCount(0);
      setHasProhibited(false);
 
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        }
      }
 
      await new Promise(resolve => setTimeout(resolve, 200));
 
      const newStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
 
      streamRef.current = newStream;
 
      if (!videoRef.current) {
        throw new Error('Video element not found');
      }
 
      videoRef.current.srcObject = newStream;
 
      await new Promise((resolve, reject) => {
        if (!videoRef.current) {
          reject(new Error('Video ref lost'));
          return;
        }
 
        const timeout = setTimeout(() => {
          reject(new Error('Video load timeout after 5 seconds'));
        }, 5000);
 
        const onReady = async () => {
          clearTimeout(timeout);
          try {
            if (!videoRef.current) {
              throw new Error('Video ref lost during play');
            }
            await videoRef.current.play();
            resolve();
          } catch (err) {
            console.warn('❌ Play error:', err);
            reject(err);
          }
        };
 
        videoRef.current.addEventListener('loadedmetadata', onReady, { once: true });
       
        if (videoRef.current.readyState >= 2) {
          onReady();
        }
      });
 
      detectionActiveRef.current = true;
     
      await new Promise(resolve => setTimeout(resolve, 500));
 
      detectLoop();
      setIsRetaking(false);
    } catch (error) {
      setIsRetaking(false);
      swal('Error', `Failed to restart camera: ${error.message}. Please refresh the page.`, 'error');
    } finally {
      isRetakingRef.current = false;
    }
  };
 
  const handleRetryQuiet = () => {
    console.log('Retrying quiet check...');
    quietStartTsRef.current = null;
    setQuietCountdownMs(QUIET_REQUIRED_MS);
    notQuietSinceRef.current = null;
    setPreExamEnv('checking');
    setQuietAchieved(false);
    passedQuietOnceRef.current = false;
  };

  const handleConfirm = () => {
    if (!snapshot || !faceDescriptor) {
      swal('Verification Incomplete', 'Please capture your photo first.', 'warning');
      return;
    }
    setConfirmed(true);
    swal({
      title: 'Identity Confirmed',
      text: 'You can now continue to the exam.',
      icon: 'success',
      buttons: false,
      timer: 1200
    });
  };
 
  const isProceedingRef = useRef(false);

  const handleProceed = () => {
    if (!confirmed || isProceedingRef.current) return;
    
    if (!quietAchieved && !passedQuietOnceRef.current) {
      swal('Quiet Environment Required', 'Please ensure 3 seconds of continuous quiet before proceeding to the exam.', 'warning');
      return;
    }
    
    isProceedingRef.current = true;
    
    if (!quietAchieved && passedQuietOnceRef.current) {
      swal({
        title: 'Background Voice Detected',
        text: 'Proceeding to the exam. The exam will still require a short period of quiet before it starts.',
        icon: 'warning',
        timer: 2500,
        buttons: false,
      }).then(() => {
        proceedNavigate();
      });
    } else {
        proceedNavigate();
    }
  };

  const proceedNavigate = () => {
    const state = {
      ...location.state,
      preverify_snapshot: snapshot,
      preverify_face_descriptor: faceDescriptor,
      voice_baseline: calibratedBaseline,
    };
    navigate('/test', { state });
    // Reset ref if navigation fails or is delayed significantly (though component usually unmounts)
    setTimeout(() => { isProceedingRef.current = false; }, 3000);
  };
 
  if (!location.state?.exam_code || !location.state?.student_name) {
    return <Navigate to="/dashboard" replace />;
  }
 
  const cameraActive = !!streamRef.current;
  const faceVisible = personsCount > 0;
  const singlePerson = personsCount === 1;
  const identityVerified = !!snapshot && !!faceDescriptor;
  const proceedEnabled = confirmed && (quietAchieved || passedQuietOnceRef.current);
 
  return (
    <div style={{
      background: '#f7f9fc',
      minHeight: '100vh',
      padding: '75px 24px 0px 24px',
      display: 'grid',
      gridTemplateColumns: '1fr 360px',
      gap: '24px',
      maxWidth: '1200px',
      margin: '0 auto',
    }}>
      <div style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
        <Typography
          sx={{
            fontSize: '32px',
            fontWeight: '700',
            color: '#0f172a',
            margin: '0 0 8px 0',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
          }}
        >
          Camera Verification
        </Typography>
        <Typography
          sx={{
            fontSize: '16px',
            color: '#475569',
            margin: 0,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
          }}
        >
          Complete system checks and verify your identity to begin
        </Typography>
        {cameraError && (
          <div style={{ color: '#ff4757', marginTop: '8px' }}>{cameraError}</div>
        )}
      </div>
 
      <div style={{ display: 'grid', gap: '16px' }}>
        {!snapshot &&
          <div style={{
            background: '#0b1020',
            borderRadius: '12px',
            border: '1px solid #111827',
            position: 'relative',
            padding: '12px'
          }}>
            <span style={{
              position: 'absolute', top: 12, left: 16,
              background: snapshot ? '#6b7280' : '#ef4444',
              color: 'white', borderRadius: 999,
              padding: '4px 8px', fontSize: 12, fontWeight: 700,
              zIndex: 5
            }}>
              {snapshot ? 'Preview' : '● Live'}
            </span>
           
            <div style={{
              position: 'relative', width: '100%', aspectRatio: '16 / 9',
              borderRadius: '8px', overflow: 'hidden'
            }}>
              {!snapshot ? (
                <>
                  {isModelLoading && (
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'rgba(11, 16, 32, 0.9)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      zIndex: 30,
                      backdropFilter: 'blur(4px)'
                    }}>
                       <div style={{
                          width: 48, height: 48, border: '4px solid rgba(99, 102, 241, 0.3)',
                          borderTopColor: '#6366f1', borderRadius: '50%',
                          animation: 'spin 1s linear infinite', marginBottom: 20
                        }} />
                      <p style={{ margin: 0, fontWeight: 700, fontSize: '18px' }}>Initializing Face Recognition</p>
                      <p style={{ margin: '8px 0 0 0', fontSize: 14, opacity: 0.7 }}>Loading AI models...</p>
                      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                    </div>
                  )}
                  {isRetaking && (
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'rgba(0,0,0,0.7)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '16px',
                      fontWeight: 600,
                      zIndex: 10,
                      flexDirection: 'row',
                    }}>
                      <GrPowerReset style={{ fontSize: 20, marginRight: 8 }} />
                      <p style={{ margin: 0 }}>Restarting camera...</p>
                    </div>
                  )}
                  <video
                    autoPlay
                    playsInline
                    muted
                    ref={videoRef}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: 'scaleX(-1)',
                      transformOrigin: 'center'
                    }}
                  />
                  <canvas
                    ref={canvasRef}
                    style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
                  />
                 
                  <div style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 20 }}>
                    <button
                      type="button"
                      onClick={handleCaptureClick}
                      disabled={!canCapture || isCapturing}
                      style={{
                        background: canCapture && !isCapturing
                          ? 'linear-gradient(90deg, #6366f1 0%, #7c3aed 100%)'
                          : '#4b5563',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '12px 24px',
                        fontWeight: 700,
                        cursor: (canCapture && !isCapturing) ? 'pointer' : 'not-allowed',
                        boxShadow: (canCapture && !isCapturing) ? '0 6px 20px rgba(99,102,241,0.35)' : 'none',
                        opacity: (canCapture && !isCapturing) ? 1 : 0.6,
                        transition: 'all 0.3s ease',
                        fontSize: '14px',
                        display: 'flex',
                        flexDirection: 'row'
                      }}
                    >
                      {isCapturing ? (
                        <>
                          <div style={{
                            width: 20, height: 20, border: '2px solid white',
                            borderTopColor: 'transparent', borderRadius: '50%',
                            animation: 'spin 1s linear infinite', marginRight: 8
                          }} />
                          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                          <p style={{ margin: 0 }}>Processing...</p>
                        </>
                      ) : (
                        <>
                          <TiCamera style={{ fontSize: 20, marginRight: 8 }} />
                          <p style={{ margin: 0 }}>Capture Photo</p>
                        </>
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <img
                  src={snapshot}
                  alt="captured-preview"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: 'scaleX(-1)',
                    transformOrigin: 'center'
                  }}
                />
              )}
            </div>
          </div>
        }
 
        <div style={{
          background: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
          padding: '16px'
        }}>
          <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Identity Verification</h4>
         
          {!snapshot && (
            <p style={{ marginTop: 8, color: '#6b7280', fontSize: '14px' }}>
              Position yourself in front of the camera. Capture button will enable when verification requirements are met.
            </p>
          )}
 
          {snapshot && (
            <>
              <p style={{ marginTop: 8, marginBottom: 12, color: '#6b7280', fontSize: '14px' }}>
                Review your captured photo:
              </p>
             
              <div style={{
                position: 'relative',
                background: '#1f2937',
                borderRadius: '8px',
                overflow: 'hidden',
                marginBottom: '16px'
              }}>
                <img
                  src={snapshot}
                  alt="identity-preview"
                  style={{
                    width: '100%',
                    display: 'block',
                    transform: 'scaleX(-1)',
                    transformOrigin: 'center',
                    borderRadius: '8px'
                  }}
                />
              </div>
             
              <div style={{ display: 'flex', gap: 12 }}>
              <button
                  type="button"
                  onClick={handleRetake}
                  disabled={isRetaking || confirmed}
                  style={{
                    flex: 1,
                    background: confirmed ? '#f3f4f6' : 'white',
                    color: confirmed ? '#9ca3af' : '#374151',
                    border: confirmed ? '1px solid #e5e7eb' : '1px solid #d1d5db',
                    borderRadius: '8px',
                    padding: '10px 16px',
                    fontWeight: 600,
                    fontSize: '14px',
                    cursor: (isRetaking || confirmed) ? 'not-allowed' : 'pointer',
                    opacity: (isRetaking || confirmed) ? 0.6 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    transition: 'all 0.2s ease',
                    flexDirection: 'row'
                  }}
                >
                  <GrPowerReset style={{ fontSize: 20, marginRight: 8 }} />
                  <p style={{ margin: 0 }}>{isRetaking ? 'Restarting...' : 'Retake'}</p>
                </button>
               
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={!faceDescriptor || confirmed}
                  style={{
                    flex: 1,
                    opacity: (!faceDescriptor || confirmed) ? 0.6 : 1,
                    background: (!faceDescriptor || confirmed) ? '#9ca3af' : '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px 16px',
                    fontWeight: 700,
                    fontSize: '14px',
                    cursor: (!faceDescriptor || confirmed) ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    transition: 'all 0.2s ease',
                  }}
                >
                  ✓ Confirm
                </button>
              </div>
            </>
          )}
        </div>
      </div>
 
      <div style={{ display: 'grid', gap: '16px' }}>
        <div style={{
          background: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
          padding: '16px'
        }}>
          <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>System Checks</h4>
          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            {[
              { label: 'Camera active', ok: cameraActive },
              { label: 'Face visible', ok: faceVisible },
              { label: 'Good lighting', ok: faceVisible && !hasProhibited },
              { label: 'Single person', ok: singlePerson },
              { label: 'Identity verified', ok: identityVerified },
              { label: 'Quiet environment', ok: quietAchieved },
            ].map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: '#374151', fontSize: '14px' }}>{item.label}</span>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 20,
                  height: 20,
                  borderRadius: 999,
                  background: item.ok ? '#d1fae5' : '#f3f4f6',
                  color: item.ok ? '#10b981' : '#9ca3af',
                  border: item.ok ? '1px solid #a7f3d0' : '1px solid #e5e7eb',
                  fontSize: 12
                }}>
                  {item.ok ? '✓' : '○'}
                </span>
              </div>
            ))}
          </div>
        </div>
 
        <div style={{
          background: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
          padding: '16px'
        }}>
          <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Requirements</h4>
          <ul
            style={{
              color: '#6b7280',
              margin: '10px 0 0 0',
              paddingLeft: '24px',
              fontSize: '14px',
              lineHeight: '1.6',
              listStyleType: 'disc',
              listStylePosition: 'outside',
            }}
          >
            <li>Center your face in frame</li>
            <li>Ensure proper lighting</li>
            <li>Remove hats/sunglasses</li>
            <li>Stay alone in frame</li>
            <li>Keep camera on during exam</li>
          </ul>
        </div>
 
        {identityVerified && (
          <div style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            borderRadius: '12px',
            padding: '16px',
            display: 'grid',
            gap: 12,
            alignContent: 'start'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#065f46' }}>
              <span style={{ fontSize: 20 }}>
                <IoMdCheckmarkCircleOutline />
              </span>
              <div>
                <div style={{ fontWeight: 700 }}>Ready to Start</div>
                <div style={{ fontSize: 13 }}>
                  {confirmed ? 'Identity confirmed.' : 'Please press Confirm to enable continue.'}
                </div>
              </div>
            </div>
            {!quietAchieved && (
              <div style={{ display: 'flex', flexDirection: 'row', gap: 6 }}>
                <div style={{ fontSize: 13, color: '#0ea5e9', fontWeight: 600 }}>
                  Quiet countdown: {typeof quietCountdownMs === 'number' ? (Math.ceil(quietCountdownMs / 250) * 0.25).toFixed(2) : '—'}s
                </div>
                <button
                  type="button"
                  onClick={handleRetryQuiet}
                  style={{
                    background: 'none',
                    border: '1px solid #0ea5e9',
                    color: '#0ea5e9',
                    borderRadius: '6px',
                    padding: '4px 8px',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    alignSelf: 'start'
                  }}
                >
                  ↻ Retry
                </button>
              </div>
            )}
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 12, color: '#334155', fontWeight: 700, marginBottom: 6 }}>
                Live voice level
              </div>
              <div style={{ height: 8, background: '#e5e7eb', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.round(audioLevel * 100)}%`,
                    height: '100%',
                    background: (audioLevel < 0.3 ? '#10b981' : audioLevel < 0.7 ? '#f59e0b' : '#ef4444'),
                    transition: 'width 120ms ease',
                  }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleProceed}
              disabled={!proceedEnabled}
              style={{
                background: proceedEnabled ? '#10b981' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 16px',
                fontWeight: 700,
                cursor: proceedEnabled ? 'pointer' : 'not-allowed',
                opacity: proceedEnabled ? 1 : 0.6
              }}
            >
              Continue to Exam →
            </button>
          </div>
        )}
      </div>
      {/* Hidden voice detection to drive quiet gate in PreVerify */}
      <VoiceDetection
        onCalibrationComplete={(baseline) => setCalibratedBaseline(baseline)} 
        onSpeechChange={setPreExamSpeech}
        onStatusChange={setPreExamEnv}
        onLevelChange={setAudioLevel}
        alertOnBackgroundSpeech={false}
        sensitivity={0.3}
        attackFrames={6}
        releaseFrames={18}
        active={true}
        resumeOnInteracted={true}
      />
    </div>
  );
};

export default PreVerify;
