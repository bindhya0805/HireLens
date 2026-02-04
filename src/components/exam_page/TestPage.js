import { useState, useEffect, useCallback, useRef } from 'react';
import Detection from './Object_Detection';
import VoiceDetection from './VoiceDetection';
import swal from 'sweetalert';
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import API from '../../actions/axios';
 
const TestPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mins_left, setMinsLeft] = useState(location.state?.mins_left || 0);
  const [secs_left, setSecsLeft] = useState(location.state?.secs_left || 0);
 
  const [face_not_visible, setFaceNotVisible] = useState(false);
  const [multiple_faces_visible, setMultipleFacesVisible] = useState(false);
  const [mobile_phone_found, setMobilePhoneFound] = useState(false);
  const [prohibited_object_found, setProhibitedObjectFound] = useState(false);
  const [tab_change_count, setTabChangeCount] = useState(0);
  const [key_press_count, setKeyPressCount] = useState(0);
  const [identity_mismatch, setIdentityMismatch] = useState(false);
  const [backgroundSpeech, setBackgroundSpeech] = useState(false);
  const voiceBaseline = location.state?.voice_baseline || null;
  const [backgroundSpeechShown, setBackgroundSpeechShown] = useState(false);
  const [preExamSpeech, setPreExamSpeech] = useState(false);
  const quietStartTsRef = useRef(null);
  const QUIET_REQUIRED_MS = 3000;
  const [quietCountdownMs, setQuietCountdownMs] = useState(null);
  const examContainerRef = useRef(null);
  const examActiveRef = useRef(true);

  useEffect(() => {
    console.log('🎯 TestPage received baseline:', voiceBaseline);
  }, [voiceBaseline]);
 
  const [fullscreenPrompt, setFullscreenPrompt] = useState(true);
  const [userInteracted, setUserInteracted] = useState(false);
  const [isInFullscreen, setIsInFullscreen] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const fullscreenRetryCount = useRef(0);
  const autoFullscreenAttempted = useRef(false);
  const isSubmittingRef = useRef(false);

  const requestFullscreen = useCallback(async () => {
    const el = document.documentElement;
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: 'hide' });
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      } else if (el.msRequestFullscreen) {
        el.msRequestFullscreen();
      } else if (el.mozRequestFullScreen) {
        el.mozRequestFullScreen();
      }
      setFullscreenPrompt(false);
      fullscreenRetryCount.current = 0;
    } catch (err) {
      console.error('Fullscreen request failed:', err);
      fullscreenRetryCount.current += 1;

      const isEdge = navigator.userAgent.includes('Edg');
      const message = isEdge
        ? 'Edge browser detected. Please click "Enter Fullscreen" to continue. You may need to allow fullscreen permissions.'
        : 'Fullscreen is required for the exam. Please click the button to enable fullscreen mode.';

      if (fullscreenRetryCount.current <= 3) {
        setTimeout(() => {
          swal({
            title: 'Fullscreen Required',
            text: message,
            icon: 'warning',
            button: {
              text: 'Try Again',
              value: true,
            },
            closeOnClickOutside: false,
            closeOnEsc: false,
          }).then((willTry) => {
            if (willTry) {
              setTimeout(() => requestFullscreen(), 500);
            }
          });
        }, 1000);
      } else {
        setFullscreenPrompt(true);
      }
    }
  }, []);

  const update_mobile_phone_found = () => {
    setMobilePhoneFound(true);
  }
  const update_prohibited_object_found = () => {
    setProhibitedObjectFound(true);
  }
  const update_face_not_visible = () => {
    setFaceNotVisible(true);
  }
  const update_multiple_faces_visible = () => {
    setMultipleFacesVisible(true);
  }
  const update_identity_mismatch = () => {
    setIdentityMismatch(true);
  }
 
  const backgroundSpeechCountRef = useRef(0);
  const speechFadeTimerRef = useRef(null);
  const BG_FADE_MS = 5000;
  const escalateTimerRef = useRef(null);
  const escalationShownRef = useRef(false);
  const NOISE_ESCALATE_MS = 30000;
  const quietGateTimerRef = useRef(null);
  useEffect(() => {
    if (backgroundSpeech) {
      backgroundSpeechCountRef.current += 1;
      setBackgroundSpeechShown(true);
      if (speechFadeTimerRef.current) clearTimeout(speechFadeTimerRef.current);
      speechFadeTimerRef.current = setTimeout(() => setBackgroundSpeechShown(false), BG_FADE_MS);
    }
  }, [backgroundSpeech]);

  useEffect(() => {
    if (escalateTimerRef.current) {
      clearTimeout(escalateTimerRef.current);
      escalateTimerRef.current = null;
    }
    if (examStarted && backgroundSpeech && !escalationShownRef.current) {
      escalateTimerRef.current = setTimeout(() => {
        if (examStarted && backgroundSpeech) {
          escalationShownRef.current = true;
          swal({
            title: 'Persistent Background Noise',
            text: 'We have detected continuous background voice/noise for over 30 seconds. Please ensure a quiet environment or pause and resume in a suitable location.',
            icon: 'warning',
            buttons: {
              cancel: 'Dismiss',
              confirm: 'Understood',
            },
            closeOnClickOutside: false,
            closeOnEsc: false,
          });
        }
      }, NOISE_ESCALATE_MS);
    } else if (!backgroundSpeech) {
      escalationShownRef.current = false;
    }
    return () => {
      if (escalateTimerRef.current) {
        clearTimeout(escalateTimerRef.current);
        escalateTimerRef.current = null;
      }
    };
  }, [backgroundSpeech, examStarted]);

  useEffect(() => {
    if (quietGateTimerRef.current) {
      clearInterval(quietGateTimerRef.current);
      quietGateTimerRef.current = null;
    }
    if (!isInFullscreen || !userInteracted || examStarted) return;
    quietStartTsRef.current = null;
    setQuietCountdownMs(QUIET_REQUIRED_MS);
    quietGateTimerRef.current = setInterval(() => {
      if (preExamSpeech) {
        quietStartTsRef.current = null;
        setQuietCountdownMs(QUIET_REQUIRED_MS);
        return;
      }
      const now = Date.now();
      if (!quietStartTsRef.current) {
        quietStartTsRef.current = now;
      }
      const elapsed = now - quietStartTsRef.current;
      setQuietCountdownMs(Math.max(0, QUIET_REQUIRED_MS - elapsed));
      if (elapsed >= QUIET_REQUIRED_MS) {
        setExamStarted(true);
        quietStartTsRef.current = null;
        if (quietGateTimerRef.current) {
          clearInterval(quietGateTimerRef.current);
          quietGateTimerRef.current = null;
        }
        setQuietCountdownMs(null);
        swal({
          title: 'Exam Started!',
          text: 'Monitoring is now active. Keep your environment secure and quiet.',
          icon: 'success',
          timer: 2500,
          button: false
        });
      }
    }, 250);
    return () => {
      if (quietGateTimerRef.current) {
        clearInterval(quietGateTimerRef.current);
        quietGateTimerRef.current = null;
      }
      setQuietCountdownMs(null);
    };
  }, [isInFullscreen, userInteracted, preExamSpeech, examStarted]);
 
  const sendLogsToServer = useCallback(() => {
    if (!examStarted) return;
   
    API.post(`/api/logs/update`, {
      exam_code: location.state?.exam_code,
      student_name: location.state?.student_name,
      student_email: location.state?.student_email,
      key_press_count: key_press_count,
      tab_change_count: tab_change_count,
      mobile_found: mobile_phone_found,
      face_not_visible: face_not_visible,
      prohibited_object_found: prohibited_object_found,
      multiple_faces_found: multiple_faces_visible,
      identity_mismatch: identity_mismatch,
      background_speech_detected: backgroundSpeech,
    })
      .then(function (response) {
        // console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });
  }, [location.state?.exam_code, location.state?.student_name, location.state?.student_email, key_press_count, tab_change_count, mobile_phone_found, face_not_visible, prohibited_object_found, multiple_faces_visible, identity_mismatch, backgroundSpeech, examStarted]);
 
  const getPreviousLogs = useCallback(() => {
    API.get(`/api/logs/logByEmail?exam_code=${location.state?.exam_code}&student_email=${location.state?.student_email}`)
      .then(function (response) {
        setKeyPressCount(parseInt(response.data.key_press_count));
        setTabChangeCount(parseInt(response.data.tab_change_count));
        setMobilePhoneFound(response.data.mobile_found);
        setMultipleFacesVisible(response.data.multiple_faces_found);
        setProhibitedObjectFound(response.data.prohibited_object_found);
        setFaceNotVisible(response.data.face_not_visible);
      })
      .catch(function (err) {
        console.log(err);
      });
  }, [location.state?.exam_code, location.state?.student_email]);
 
  const initialLogPostRef = useRef(false);
  useEffect(() => {
    if (initialLogPostRef.current || !examStarted) return;
    if (!location.state?.exam_code || !location.state?.student_email) return;
    sendLogsToServer();
    initialLogPostRef.current = true;
  }, [sendLogsToServer, location.state?.exam_code, location.state?.student_email, examStarted]);
 
  useEffect(() => {
    if (!examStarted || !location.state?.exam_code || !location.state?.student_email) return;
    sendLogsToServer();
  }, [mobile_phone_found, prohibited_object_found, face_not_visible, multiple_faces_visible, identity_mismatch, backgroundSpeech, tab_change_count, key_press_count, sendLogsToServer, location.state?.exam_code, location.state?.student_email, examStarted]);
 
  useEffect(() => {
    if (!examStarted) return;
    const id = setInterval(() => {
      if (!location.state?.exam_code || !location.state?.student_email) return;
      sendLogsToServer();
    }, 30000);
    return () => clearInterval(id);
  }, [sendLogsToServer, location.state?.exam_code, location.state?.student_email, examStarted]);
 
  const lastTabSwitchRef = useRef(0);
  const visibilityTimeoutRef = useRef(null);
 
  const handleVisibilityChange = useCallback(() => {
    if (!examStarted) return;
    const isHidden = document.visibilityState === 'hidden';
    const lostFocus = !document.hasFocus();

    if (isHidden || lostFocus) {
      if (visibilityTimeoutRef.current) clearTimeout(visibilityTimeoutRef.current);
      visibilityTimeoutRef.current = setTimeout(() => {
        const hiddenNow = document.visibilityState === 'hidden';
        const lostFocusNow = !document.hasFocus();
        if (hiddenNow || lostFocusNow) {
          const now = Date.now();
          if (now - lastTabSwitchRef.current > 1500) {
            lastTabSwitchRef.current = now;
            setTabChangeCount(prev => prev + 1);
            swal("Tab Switch Detected", "Action has been Recorded", "error");
          }
        }
      }, 300);
    } else {
      if (visibilityTimeoutRef.current) {
        clearTimeout(visibilityTimeoutRef.current);
        visibilityTimeoutRef.current = null;
      }
      const isFullscreen = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      );
      if (!isFullscreen && examActiveRef.current && userInteracted) {
        swal({
          title: 'Fullscreen Required',
          text: 'Fullscreen mode is required during the exam. Click OK to re-enable fullscreen.',
          icon: 'warning',
          button: {
            text: 'Re-enable Fullscreen',
            value: true,
          },
          closeOnClickOutside: false,
          closeOnEsc: false,
        }).then(() => {
          requestFullscreen();
        });
      }
    }
  }, [examStarted, requestFullscreen, userInteracted]);
 
  const handleContextMenu = useCallback((event) => {
    if (!examStarted) return;
   
    event.preventDefault();
    swal("Right Click Disabled", "Action has been Recorded", "error");
  }, [examStarted]);
 
  const handleKeyPress = useCallback((event) => {
    if (!examStarted) return;
    if (event.key === 'Escape' || event.key === 'F11') {
      event.preventDefault();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    }
    const isFullscreen = !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );

    if (!isFullscreen && examActiveRef.current && userInteracted) {
      event.preventDefault();
      swal({
        title: 'Fullscreen Required',
        text: 'Fullscreen mode is required during the exam. Click OK to re-enable fullscreen.',
        icon: 'warning',
        button: {
          text: 'Re-enable Fullscreen',
          value: true,
        },
        closeOnClickOutside: false,
        closeOnEsc: false,
      }).then(() => {
        requestFullscreen();
      });
      return;
    }

    if (event.ctrlKey || event.altKey || event.key === 'F11' || event.key === 'Escape') {
      event.preventDefault();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
      setKeyPressCount(prev => prev + 1);
      if (event.key === 'F11' || event.key === 'Escape') {
        swal("Fullscreen Enforced", "Use 'Exit Exam' to leave fullscreen.", "error");
      } else {
        swal("Prohibited Key Press", "Action has been Recorded", "error");
      }
    }
  }, [examStarted, userInteracted, requestFullscreen]);

  const handleBeforeUnload = useCallback((event) => {
    if (!examStarted) return;
    event.preventDefault();
    event.returnValue = '';
    return '';
  }, [examStarted]);
 
  useEffect(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange, false);
    window.addEventListener('blur', handleVisibilityChange, false);
    window.addEventListener('focus', handleVisibilityChange, false);
    document.addEventListener('contextmenu', handleContextMenu, false);
    window.addEventListener('keydown', handleKeyPress, true);
    window.addEventListener('beforeunload', handleBeforeUnload, false);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange, false);
      window.removeEventListener('blur', handleVisibilityChange, false);
      window.removeEventListener('focus', handleVisibilityChange, false);
      document.removeEventListener('contextmenu', handleContextMenu, false);
      window.removeEventListener('keydown', handleKeyPress, true);
      window.removeEventListener('beforeunload', handleBeforeUnload, false);
    };
  }, [handleVisibilityChange, handleContextMenu, handleKeyPress, handleBeforeUnload]);

  const handleUserInteraction = useCallback(() => {
    setUserInteracted(true);
    requestFullscreen();
  }, [requestFullscreen]);
 
  useEffect(() => {
    if (!autoFullscreenAttempted.current) {
      autoFullscreenAttempted.current = true;
     
      setTimeout(() => {
        const isEdge = navigator.userAgent.includes('Edg');
       
        if (!isEdge) {
          requestFullscreen().then(() => {
            setUserInteracted(true);
          }).catch(() => {
            setFullscreenPrompt(true);
          });
        }
      }, 1000);
    }
  }, [requestFullscreen]);
 
  useEffect(() => {
    const onFullscreenChange = () => {
      const isFullscreen = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      );
 
      setIsInFullscreen(isFullscreen);
      if (isFullscreen) {
        setUserInteracted(true);
      }

      if (!isFullscreen && !examStarted && examActiveRef.current) {
        setFullscreenPrompt(true);
      }

      if (!isFullscreen && examActiveRef.current && userInteracted && examStarted) {
        setTimeout(() => {
          if (!document.fullscreenElement && examActiveRef.current) {
            swal({
              title: 'Fullscreen Required',
              text: 'Fullscreen mode is required during the exam. Click OK to re-enable fullscreen.',
              icon: 'warning',
              button: {
                text: "Re-enable Fullscreen",
                value: true,
              },
              closeOnClickOutside: false,
              closeOnEsc: false,
            }).then(() => {
              requestFullscreen();
            });
          }
        }, 1000);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    document.addEventListener('mozfullscreenchange', onFullscreenChange);
    document.addEventListener('MSFullscreenChange', onFullscreenChange);
 
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
      document.removeEventListener('mozfullscreenchange', onFullscreenChange);
      document.removeEventListener('MSFullscreenChange', onFullscreenChange);
    };
  }, [requestFullscreen, userInteracted, examStarted]);
 
  const handleSubmit = useCallback(async () => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    
    sendLogsToServer();
    examActiveRef.current = false;
    setExamStarted(false);
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    } catch (e) {}
   
    document.removeEventListener('visibilitychange', handleVisibilityChange, false);
    document.removeEventListener('contextmenu', handleContextMenu, false);
    document.removeEventListener('keydown', handleKeyPress, false);
    swal({
      title: "Exam Submitted",
      text: "Your exam has been submitted successfully",
      icon: "success",
      buttons: false,
      timer: 1500
    });
    navigate('/dashboard');
  }, [sendLogsToServer, navigate, handleVisibilityChange, handleContextMenu, handleKeyPress]);
 
  useEffect(() => {
    if (!examStarted) return;
   
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideInUp {
        from {
          opacity: 0;
          transform: translateY(30px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
     
      @keyframes pulse {
        0%, 100% {
          transform: scale(1);
        }
        50% {
          transform: scale(1.02);
        }
      }
     
      .exam-container-pseudo::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(circle at 20% 80%, #00d4aa 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, #00a8ff 0%, transparent 50%);
        opacity: 0.06;
        z-index: 0;
        pointer-events: none;
      }
     
      .timer-urgent {
        animation: pulse 1s infinite;
        color: #ff6b6b !important;
      }
    `;
    document.head.appendChild(style);
    getPreviousLogs();
 
    const timer = setInterval(() => {
      if (secs_left > 0) {
        setSecsLeft(prev => prev - 1);
      } else if (mins_left > 0) {
        setMinsLeft(prev => prev - 1);
        setSecsLeft(59);
      } else {
        clearInterval(timer);
        handleSubmit();
      }
    }, 1000);
 
    return () => {
      document.head.removeChild(style);
      clearInterval(timer);
    };
  }, [mins_left, secs_left, getPreviousLogs, handleSubmit, examStarted]);
 
  if (!location.state?.exam_code || !location.state?.student_name) {
    return <Navigate to="/dashboard" replace />;
  }
 
  const isTimeUrgent = mins_left <= 5;
 
  return (
    <div
      className="exam-container-pseudo"
      ref={examContainerRef}
      style={{
        background: '#f7f9fc',
        minHeight: '100vh',
        padding: '80px 24px 24px',
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: '360px 1fr',
        gridTemplateRows: '100%',
        gridTemplateAreas: `
          "leftside exam"
        `,
        gap: '24px'
      }}
    >
      {fullscreenPrompt && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '40px',
            maxWidth: '520px',
            textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            animation: 'slideInUp 0.5s ease-out'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🖥️</div>
            <h3 style={{ margin: '0 0 15px 0', color: '#1a1a1a', fontSize: '1.4rem' }}>
              Fullscreen Required to Start Exam
            </h3>
            <p style={{ margin: '0 0 10px 0', color: '#666', lineHeight: '1.6' }}>
              The exam will only begin after you enter fullscreen mode. All monitoring systems will start once fullscreen is active.
            </p>
            <div style={{
              background: 'rgba(6,182,212,0.1)',
              border: '1px solid rgba(6,182,212,0.3)',
              borderRadius: '8px',
              padding: '12px',
              margin: '15px 0',
              color: '#0891b2'
            }}>
              <strong>📌 For Edge users:</strong> You may see a permission prompt - please click "Allow" when requested.
            </div>
            <button
              type="button"
              onClick={handleUserInteraction}
              style={{
                background: 'linear-gradient(45deg, #06b6d4, #0ea5e9)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '16px 32px',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '18px',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 20px rgba(6,182,212,0.3)',
                width: '100%',
                marginBottom: '15px'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 30px rgba(6,182,212,0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 20px rgba(6,182,212,0.3)';
              }}
            >
              Enter Fullscreen & Start Exam
            </button>
            <p style={{ margin: '0', fontSize: '0.85rem', color: '#999', lineHeight: '1.4' }}>
              🔒 Monitoring will begin only after fullscreen is active<br/>
              ⚠️ F11, Escape, Ctrl, and Alt keys will be blocked during the exam
            </p>
          </div>
        </div>
      )}
 
      {/* PRE-EXAM STATUS - SHOW WHILE WAITING FOR FULLSCREEN */}
      {!examStarted && !fullscreenPrompt && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '30px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '15px' }}>⏳</div>
            <h3 style={{ margin: '0 0 10px 0', color: '#1a1a1a' }}>
              Preparing Exam Environment
            </h3>
            <p style={{ margin: '0', color: '#666' }}>
              Fullscreen activated. Waiting for 3 seconds of quiet...
            </p>
            {typeof quietCountdownMs === 'number' && (
              <p style={{ margin: '8px 0 0 0', color: '#0ea5e9', fontWeight: 600 }}>
                Quiet countdown: {(Math.ceil(quietCountdownMs / 250) * 0.25).toFixed(2)}s
              </p>
            )}
          </div>
        </div>
      )}
 
      {/* MAIN EXAM INTERFACE - ONLY SHOW AFTER EXAM STARTS */}
      {examStarted && (
        <>
          <div
            style={{
              gridArea: 'leftside',
              display: 'grid',
              gridTemplateRows: 'auto 1fr',
              gap: '20px',
              height: '100%'
            }}
          >
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: '15px',
                padding: '20px',
                boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
                border: '1px solid rgba(0, 0, 0, 0.1)',
                position: 'relative',
                zIndex: 2,
                animation: 'slideInUp 0.6s ease-out',
                display: 'grid',
                gridTemplateColumns: '1fr',
                gridTemplateRows: 'auto auto',
                gridTemplateAreas: `
                  "info"
                  "instructions"
                `,
                alignItems: 'start',
                gap: '15px'
              }}
            >
              <div style={{ gridArea: 'info' }}>
                <h2 style={{
                  margin: 0,
                  fontSize: '1.3rem',
                  fontWeight: '700',
                  background: 'linear-gradient(45deg, #000000, #2d2d2d, #00d4aa)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}>
                  {location.state?.student_name}
                </h2>
                <p style={{
                  margin: '5px 0 0 0',
                  fontSize: '0.9rem',
                  color: '#666666',
                  fontWeight: '500'
                }}>
                  Exam ID: {location.state?.exam_code}
                </p>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '5px',
                  padding: '4px 8px',
                  background: isInFullscreen ? 'rgba(0,212,170,0.1)' : 'rgba(255,107,107,0.1)',
                  color: isInFullscreen ? '#00d4aa' : '#ff6b6b',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600
                }}>
                  {isInFullscreen ? '🟢' : '🔴'}
                  {isInFullscreen ? 'Fullscreen Active' : 'Fullscreen Required'}
                </div>
                {/* Compact badge: Background voice status */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '6px',
                  padding: '4px 8px',
                  background: backgroundSpeechShown ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)',
                  color: backgroundSpeechShown ? '#b91c1c' : '#065f46',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600
                }}>
                  {backgroundSpeechShown ? '🔴' : '🟢'}
                  Bg Voice: {backgroundSpeechShown ? 'Detected' : 'Quiet'}
                </div>
              </div>
              <div style={{ gridArea: 'instructions' }}>
                <h4 style={{
                  margin: '0 0 8px 0',
                  fontSize: '1rem',
                  fontWeight: '700',
                  color: '#1a1a1a'
                }}>
                  Monitoring Active
                </h4>
                <p style={{
                  margin: 0,
                  fontSize: '0.8rem',
                  color: '#666666',
                  lineHeight: '1.5',
                }}>
                  🔒 Session monitoring is now active<br />
                  📹 Keep your face visible to the camera<br />
                  📱 Remove any prohibited objects from view
                </p>
              </div>        
            </div>
 
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: '15px',
                padding: '20px',
                boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
                border: '1px solid rgba(0, 0, 0, 0.1)',
                position: 'relative',
                zIndex: 2,
                animation: 'slideInUp 0.9s ease-out',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
            >
              <h4 style={{
                margin: '0 0 15px 0',
                fontSize: '1.1rem',
                fontWeight: '700',
                color: '#1a1a1a',
                textAlign: 'center'
              }}>
                Camera Monitoring
              </h4>
             
              <div style={{
                border: '2px solid rgba(0, 0, 0, 0.1)',
                borderRadius: '12px',
                overflow: 'hidden',
                position: 'relative',
                width: '100%',
                flex: 1,
                minHeight: 0,
                background: '#0b1020',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                aspectRatio: '16 / 9'
              }}>
                <span style={{
                  position: 'absolute',
                  top: 10,
                  left: 10,
                  background: '#ef4444',
                  color: '#ffffff',
                  borderRadius: '999px',
                  fontSize: 12,
                  fontWeight: 700,
                  padding: '4px 8px',
                  zIndex: 2
                }}>Live</span>
                {/* Monitoring components overlay (non-interactive to avoid click blocking) */}
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                  <Detection
                    FaceNotVisible={update_face_not_visible}
                    MultipleFacesVisible={update_multiple_faces_visible}
                    MobilePhone={update_mobile_phone_found}
                    ProhibitedObject={update_prohibited_object_found}
                    BaselineDescriptor={location.state?.preverify_face_descriptor}
                    IdentityMismatch={update_identity_mismatch}
                  >
                    <VoiceDetection
                      onSpeechChange={setBackgroundSpeech}
                      alertOnBackgroundSpeech={true}
                      sensitivity={0.11}
                      active={userInteracted}
                      resumeOnInteracted={userInteracted}
                      initialBaseline={voiceBaseline} // ADD THIS ✅
                    />
                  </Detection>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
                <span style={{ width: 8, height: 8, borderRadius: 999, background: '#16a34a', display: 'inline-block' }}></span>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>Monitoring Active</span>
              </div>
            </div>
          </div>
 
          <div
            style={{
              gridArea: 'exam',
              background: '#ffffff',
              borderRadius: '16px',
              padding: '16px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Top control bar: Timer + Exit Exam (like second screenshot) */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '12px',
              padding: '8px 8px 12px',
              borderBottom: '1px solid #e5e7eb'
            }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                borderRadius: '12px',
                background: '#f3f4f6',
                color: '#374151',
                fontWeight: 600,
                fontSize: '14px',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.06)'
              }}>
                <span style={{ display: 'inline-flex', alignItems: 'center' }}>🕒</span>
                <span>Time Remaining</span>
                <span className={isTimeUrgent ? 'timer-urgent' : ''} style={{
                  fontFamily: 'monospace',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: isTimeUrgent ? '#ff6b6b' : '#111827'
                }}>
                  {String(mins_left).padStart(2, '0')}:{String(secs_left).padStart(2, '0')}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                style={{
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(239,68,68,0.35)'
                }}
              >
                Exit Exam
              </button>
            </div>
            <iframe
              src={location.state?.exam_link}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                borderRadius: '12px'
              }}
              title="Exam"
            />
          </div>
        </>
      )}

      {/* Pre-exam voice detection (hidden, non-visual). Active when fullscreen but exam not started. */}
      <VoiceDetection
        onSpeechChange={setPreExamSpeech}
        alertOnBackgroundSpeech={false}
        sensitivity={0.25}
        attackFrames={6}
        releaseFrames={12}
        active={isInFullscreen && userInteracted && !examStarted}
        resumeOnInteracted={userInteracted}
        initialBaseline={voiceBaseline}
      />
    </div>
  );
}
 
export default TestPage;