import { useEffect, useRef } from 'react';
import swal from 'sweetalert';
import * as posenet from '@tensorflow-models/posenet';

const PoseDetection = ({ active = true, minConfidence = 0.8, alertDebounceMs = 10000 }) => {
  const videoRef = useRef(null);
  const netRef = useRef(null);
  const rafIdRef = useRef(null);
  const lastAlertTsRef = useRef(0);

  useEffect(() => {
    let cancelled = false;

    const ensureVideo = async () => {
      const video = videoRef.current;
      if (!video) return null;

      if (window.stream) {
        video.srcObject = window.stream;
      } else {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user' } });
          video.srcObject = stream;
        } catch (err) {
          console.warn('PoseDetection: failed to get user media', err);
          return null;
        }
      }

      return new Promise((resolve) => {
        const onReady = () => {
          video.play().then(() => resolve(video)).catch(() => resolve(video));
        };
        if (video.readyState >= 2) {
          onReady();
        } else {
          video.addEventListener('loadedmetadata', onReady, { once: true });
        }
      });
    };

    const loadModel = async () => {
      if (netRef.current) return netRef.current;
      const net = await posenet.load({
        architecture: 'ResNet50',
        quantBytes: 2,
        inputResolution: { width: 640, height: 480 },
        scale: 0.6,
      });
      netRef.current = net;
      return net;
    };

    const loop = async () => {
      if (cancelled || !active) return;
      const video = videoRef.current;
      const net = netRef.current;
      if (!video || !net || !video.videoWidth || !video.videoHeight) {
        rafIdRef.current = requestAnimationFrame(loop);
        return;
      }

      try {
        const pose = await net.estimateSinglePose(video);
        const keypoints = pose?.keypoints || [];
        if (keypoints.length >= 5) {
          const leftEar = keypoints[3];
          const rightEar = keypoints[4];

          const now = Date.now();
          const canAlert = (now - (lastAlertTsRef.current || 0)) >= alertDebounceMs;
          if (canAlert) {
            if ((leftEar?.score ?? 0) < minConfidence) {
              swal('You looked away from the Screen (To the Right)');
              lastAlertTsRef.current = now;
            } else if ((rightEar?.score ?? 0) < minConfidence) {
              swal('You looked away from the Screen (To the Left)');
              lastAlertTsRef.current = now;
            }
          }
        }
      } catch (err) {
        // console.warn('PoseDetection estimate failed', err);
      }

      rafIdRef.current = requestAnimationFrame(loop);
    };

    const start = async () => {
      if (!active) return;
      const video = await ensureVideo();
      if (cancelled || !video) return;
      await loadModel();
      rafIdRef.current = requestAnimationFrame(loop);
    };

    start();

    return () => {
      cancelled = true;
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [active, minConfidence, alertDebounceMs]);


  return (
    <video
      ref={videoRef}
      style={{ display: 'none' }}
      playsInline
      muted
    />
  );
};

export default PoseDetection;