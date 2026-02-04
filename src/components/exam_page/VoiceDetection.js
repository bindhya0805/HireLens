import { useEffect, useRef, useState } from 'react';
import swal from 'sweetalert';

const VoiceDetection = ({
  onSpeechChange,
  onStatusChange,
  onLevelChange,
  alertOnBackgroundSpeech = true,
  sensitivity = 0.5,
  alertIntervalMs = 2000,
  minRmsThreshold = 0.008,
  thresholdMultiplier = 2.0,
  attackFrames = 3,
  releaseFrames = 15,
  zcrMin = 0.02,
  zcrMax = 0.25,
  ambientNoiseThreshold = 0.02,
  continuousNoiseFrames = 60,
  active = false,
  resumeOnInteracted = false,
  initialBaseline = null,
  onCalibrationComplete,
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [hasBackgroundNoise, setHasBackgroundNoise] = useState(false);
  const [environmentStatus, setEnvironmentStatus] = useState('checking');

  const audioCtxRef = useRef(null);
  const streamRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(null);
  const baselineRef = useRef(0.002);
  const attackCountRef = useRef(0);
  const releaseCountRef = useRef(0);
  const continuousNoiseCountRef = useRef(0);
  const alertOpenRef = useRef(false);
  const noiseHistoryRef = useRef([]);
  const calibrationRef = useRef({ samples: [], isCalibrating: true });
  const calibrationCallbackFiredRef = useRef(false);
  const levelSmoothRef = useRef(0);
  
  const quietFramesRef = useRef(0);
  const manuallyClosedRef = useRef(false);
  const requiredQuietFrames = 60;

  useEffect(() => {
    if (initialBaseline !== null && initialBaseline > 0) {
      console.log('✅ VoiceDetection: Using pre-calibrated baseline:', initialBaseline);
      baselineRef.current = initialBaseline;
      calibrationRef.current.isCalibrating = false;
      setEnvironmentStatus('quiet');
    } else {
      console.log('⚠️ VoiceDetection: No initial baseline, will calibrate');
    }
  }, [initialBaseline]);

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      if (!active) {
        console.log('❌ VoiceDetection NOT starting - active is false');
        return;
      }
      console.log('✅ VoiceDetection starting...');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            noiseSuppression: true,
            echoCancellation: true,
            autoGainControl: true,
          },
          video: false,
        });
        console.log('✅ Microphone access granted');
        if (cancelled) return;
        streamRef.current = stream;

        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        audioCtxRef.current = audioCtx;
        try { await audioCtx.resume(); } catch (_) {}
        const source = audioCtx.createMediaStreamSource(stream);

        const compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.value = -35;
        compressor.knee.value = 5;
        compressor.ratio.value = 8;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.15;

        const highpass = audioCtx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.value = 180;
        highpass.Q.value = 0.8;

        const lowpass = audioCtx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 3800;
        lowpass.Q.value = 0.8;

        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.3;
        analyserRef.current = analyser;

        source.connect(compressor);
        compressor.connect(highpass);
        highpass.connect(lowpass);
        lowpass.connect(analyser);

        const buffer = new Float32Array(analyser.frequencyBinCount);
        const frequencyBuffer = new Uint8Array(analyser.frequencyBinCount);
        
        let frameCount = 0;

        const loop = () => {
          frameCount++;
          analyser.getFloatTimeDomainData(buffer);
          analyser.getByteFrequencyData(frequencyBuffer);

          let sumSq = 0;
          let zeroCrossings = 0;
          let prevSign = 0;
          for (let i = 0; i < buffer.length; i++) {
            const sample = buffer[i];
            sumSq += sample * sample;
            const sign = sample > 0 ? 1 : sample < 0 ? -1 : 0;
            if (prevSign !== 0 && sign !== prevSign && sign !== 0) zeroCrossings += 1;
            if (sign !== 0) prevSign = sign;
          }
          const rms = Math.sqrt(sumSq / buffer.length);
          const zcr = zeroCrossings / buffer.length;

          if (frameCount === 1 || frameCount % 60 === 0) {  // Log on start and every ~1 second
            console.log('🎤 Loop running - RMS:', rms.toFixed(4), 'Level:', levelSmoothRef.current.toFixed(2));
          }

          let spectralEnergy = 0;
          for (let i = 0; i < frequencyBuffer.length; i++) {
            spectralEnergy += frequencyBuffer[i];
          }
          const avgSpectralEnergy = spectralEnergy / frequencyBuffer.length;

          if (calibrationRef.current.isCalibrating) {
            calibrationRef.current.samples.push(rms);
            
            if (calibrationRef.current.samples.length === 30) {
              const currentAvg = calibrationRef.current.samples.reduce((a, b) => a + b) / calibrationRef.current.samples.length;
              
              // Relaxed threshold from 0.035 to 0.055 to reduce false positives
              if (currentAvg > 0.055) {
                console.warn('⚠️ Environment too noisy during calibration, pausing loop');
                calibrationRef.current.samples = [];
                swal({
                  title: 'Environment Too Noisy',
                  text: `Detected noise level: ${(currentAvg * 1000).toFixed(2)} (max: 55.0)\n\nPlease:\n• Turn off TV/radio/music\n• Close windows\n• Ask others to leave\n• Move to a quieter room\n\nCalibration will restart automatically.`,
                  icon: 'warning',
                  button: 'OK',
                }).then(() => {
                   console.log('🔄 Restarting loop after noise alert');
                   rafRef.current = requestAnimationFrame(loop);
                });
                return;
              }
            }
            
            if (calibrationRef.current.samples.length >= 90) {
              const avgNoise = calibrationRef.current.samples.reduce((a, b) => a + b) / calibrationRef.current.samples.length;
              const calculatedBaseline = avgNoise * 0.9;
              
              const MAX_BASELINE = 0.06; // Relaxed from 0.008 to 0.06 to allow higher ambient noise if calibrated
              if (calculatedBaseline > MAX_BASELINE) {
                baselineRef.current = 0.003;
                console.warn('Noisy environment detected. Using default baseline.');
              } else {
                baselineRef.current = Math.max(0.001, calculatedBaseline);
              }
              
              calibrationRef.current.isCalibrating = false;
              
              if (onCalibrationComplete && !calibrationCallbackFiredRef.current) {
                onCalibrationComplete(baselineRef.current);
                calibrationCallbackFiredRef.current = true;
              }
              
              console.log('Calibration complete. Baseline:', baselineRef.current);
            }
          }

          noiseHistoryRef.current.push(rms);
          if (noiseHistoryRef.current.length > 100) {
            noiseHistoryRef.current.shift();
          }

          const sortedNoise = [...noiseHistoryRef.current].sort((a, b) => a - b);
          const noiseFloor = sortedNoise[Math.floor(sortedNoise.length * 0.15)] || 0.002;

          const baseline = baselineRef.current;
          const minThreshold = minRmsThreshold * (1 / Math.max(0.5, sensitivity));
          const factor = thresholdMultiplier * sensitivity;

          const hasSpectralNoise = avgSpectralEnergy > 50;
          // Ensure we don't flag accepted baseline levels as noise
          const effectiveAmbientThreshold = Math.max(ambientNoiseThreshold, baselineRef.current * 1.5);
          const hasTemporalNoise = rms > effectiveAmbientThreshold;
          const aboveNoiseFloor = rms > noiseFloor * 2.5;
          
          const isSpeechCandidate = rms > baseline * factor + minThreshold && zcr > zcrMin && zcr < zcrMax;
          const isAnyNoise = hasSpectralNoise || hasTemporalNoise || aboveNoiseFloor;

          if (isSpeechCandidate) {
            attackCountRef.current += 1;
            releaseCountRef.current = 0;
          } else {
            releaseCountRef.current += 1;
            attackCountRef.current = 0;
            const alpha = 0.995;
            baselineRef.current = alpha * baseline + (1 - alpha) * rms;
          }

          const attackNeeded = attackFrames;
          const releaseNeeded = releaseFrames;

          let nextSpeaking = speaking;
          if (!speaking && attackCountRef.current >= attackNeeded) {
            nextSpeaking = true;
          } else if (speaking && releaseCountRef.current >= releaseNeeded) {
            nextSpeaking = false;
          }

          if (nextSpeaking !== speaking) {
            setSpeaking(nextSpeaking);
            if (typeof onSpeechChange === 'function') onSpeechChange(nextSpeaking);
          }

          const isSignificantNoise = rms > baseline * factor + minThreshold;
          
          if (isAnyNoise && !isSignificantNoise && !calibrationRef.current.isCalibrating) {
            continuousNoiseCountRef.current += 1;
          } else {
            continuousNoiseCountRef.current = 0;
          }

          const currentHasBackgroundNoise = continuousNoiseCountRef.current >= continuousNoiseFrames;
          const currentHasSpeech = isSpeechCandidate;

          if (currentHasBackgroundNoise !== hasBackgroundNoise) {
            setHasBackgroundNoise(currentHasBackgroundNoise);
          }

          const newStatus = calibrationRef.current.isCalibrating ? 'calibrating' :
                            currentHasBackgroundNoise ? 'noisy' : 
                            currentHasSpeech ? 'speech' : 'quiet';

          if (newStatus !== environmentStatus) {
            setEnvironmentStatus(newStatus);
            if (typeof onStatusChange === 'function') onStatusChange(newStatus);
          }

          // Emit normalized audio level (0..1) for UI meters
          const target = baseline * factor + minThreshold;
          const rawLevel = target > 0 ? Math.max(0, Math.min(1, (rms - baseline) / target)) : 0;
          // Smooth to avoid jitter
          const alpha = 0.85;
          levelSmoothRef.current = alpha * levelSmoothRef.current + (1 - alpha) * rawLevel;
          if (typeof onLevelChange === 'function') onLevelChange(levelSmoothRef.current);

          const hasBackgroundActivity = currentHasBackgroundNoise;
          
          if (alertOnBackgroundSpeech && !calibrationRef.current.isCalibrating) {
            if (hasBackgroundActivity) {
              quietFramesRef.current = 0;
              manuallyClosedRef.current = false;
              
              if (!alertOpenRef.current) {
                alertOpenRef.current = true;
                swal({
                  title: 'Background Voice Detected',
                  text: 'We detected background voices. Please move to a completely quiet location. The alert will remain open until no background noise is detected for 2 continuous seconds, or you can click OK to dismiss it manually.',
                  icon: 'warning',
                  button: {
                    text: "OK, I'll be quiet",
                    value: true,
                    visible: true,
                    className: "",
                    closeModal: true,
                  },
                  closeOnClickOutside: false,
                  closeOnEsc: false,
                })
                .then((willBeQuiet) => {
                  if (willBeQuiet) {
                    alertOpenRef.current = false;
                    manuallyClosedRef.current = true;
                    quietFramesRef.current = 0;
                    
                    swal({
                      title: 'Got it!',
                      text: 'Please ensure your environment stays quiet during the exam.',
                      icon: 'success',
                      timer: 2000,
                      button: false
                    });
                  }
                });
              }
            } else {
              if (!manuallyClosedRef.current) {
                quietFramesRef.current += 1;
                
                if (quietFramesRef.current >= requiredQuietFrames && alertOpenRef.current) {
                  try { 
                    swal.close(); 
                  } catch (_) {}
                  alertOpenRef.current = false;
                  quietFramesRef.current = 0;
                }
              }
            }
          }

          rafRef.current = requestAnimationFrame(loop);
        };

        loop();
      } catch (err) {
        console.error('Microphone access failed:', err);
        swal('Microphone Error', 'Please allow microphone permission to enable voice detection.', 'error');
      }
    };

    if (active) start();

    return () => {
      console.log('🛑 VoiceDetection stopping/cleaning up');
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      try {
        const ctx = audioCtxRef.current;
        if (ctx && ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      } catch (_) {}
      audioCtxRef.current = null;
      if (streamRef.current) {
        try {
          streamRef.current.getTracks().forEach(t => t.stop());
        } catch (_) {}
        streamRef.current = null;
      }
      if (alertOpenRef.current) {
        try { 
          swal.close(); 
        } catch (_) {}
        alertOpenRef.current = false;
      }
      calibrationCallbackFiredRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    if (resumeOnInteracted && audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, [resumeOnInteracted]);

  return null;
};

export default VoiceDetection;
