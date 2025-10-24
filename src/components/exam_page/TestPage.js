import { useState, useEffect, useCallback, useRef } from 'react';
import Detection from './Object_Detection';
import swal from 'sweetalert';
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import API from '../../actions/axios';

function TestPage() {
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
  const examContainerRef = useRef(null);
  const examActiveRef = useRef(true);
  const [fullscreenPrompt, setFullscreenPrompt] = useState(false);

  function update_mobile_phone_found(){
    setMobilePhoneFound(true);
  }
  function update_prohibited_object_found(){
    setProhibitedObjectFound(true);
  }
  function update_face_not_visible(){
    setFaceNotVisible(true);
  }
  function update_multiple_faces_visible(){
    setMultipleFacesVisible(true);
  }
  function update_identity_mismatch(){
    setIdentityMismatch(true);
  }

  const sendLogsToServer = useCallback(() => {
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
    })
      .then(function (response) {
        console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });
  }, [location.state?.exam_code, location.state?.student_name, location.state?.student_email, key_press_count, tab_change_count, mobile_phone_found, face_not_visible, prohibited_object_found, multiple_faces_visible, identity_mismatch]);

    const getPreviousLogs = useCallback(() => {
      API.get(`/api/logs/logByEmail?exam_code=${location.state?.exam_code}&student_email=${location.state?.student_email}`) // Updated
        .then(function (response) {
          console.log(response);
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

  // Kick off an initial log create/update so subsequent updates succeed
  const initialLogPostRef = useRef(false);
  useEffect(() => {
    if (initialLogPostRef.current) return;
    if (!location.state?.exam_code || !location.state?.student_email) return;
    sendLogsToServer();
    initialLogPostRef.current = true;
  }, [sendLogsToServer, location.state?.exam_code, location.state?.student_email]);

  // Push updates whenever flags or counters change
  useEffect(() => {
    if (!location.state?.exam_code || !location.state?.student_email) return;
    sendLogsToServer();
  }, [mobile_phone_found, prohibited_object_found, face_not_visible, multiple_faces_visible, identity_mismatch, tab_change_count, key_press_count, sendLogsToServer, location.state?.exam_code, location.state?.student_email]);

  // Periodic autosave of logs during the exam
  useEffect(() => {
    const id = setInterval(() => {
      if (!location.state?.exam_code || !location.state?.student_email) return;
      sendLogsToServer();
    }, 30000); // every 30s
    return () => clearInterval(id);
  }, [sendLogsToServer, location.state?.exam_code, location.state?.student_email]);

  // Dedup tab switch increments across multiple events
  const lastTabSwitchRef = useRef(0);
  const visibilityTimeoutRef = useRef(null);

  const handleVisibilityChange = useCallback(() => {
    if (document.visibilityState === 'hidden') {
      if (visibilityTimeoutRef.current) clearTimeout(visibilityTimeoutRef.current);
      visibilityTimeoutRef.current = setTimeout(() => {
        if (document.visibilityState === 'hidden' && !document.hasFocus()) {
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
    }
  }, []);


  const handleContextMenu = useCallback((event) => {
    event.preventDefault();
    swal("Right Click Disabled", "Action has been Recorded", "error");
  }, []);

  const handleKeyPress = useCallback((event) => {
    if (event.ctrlKey || event.altKey || event.key === 'F11' || event.key === 'Escape') {
      event.preventDefault();
      setKeyPressCount(prev => prev + 1);
      if (event.key === 'F11' || event.key === 'Escape') {
        swal("Fullscreen Enforced", "Use 'Exit Exam' to leave fullscreen.", "error");
      } else {
        swal("Prohibited Key Press", "Action has been Recorded", "error");
      }
    }
  }, []);

  // Attach listeners once on mount with stable callbacks
  useEffect(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange, false);
    document.addEventListener('contextmenu', handleContextMenu, false);
    document.addEventListener('keydown', handleKeyPress, false);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange, false);
      document.removeEventListener('contextmenu', handleContextMenu, false);
      document.removeEventListener('keydown', handleKeyPress, false);
    };
  }, [handleVisibilityChange, handleContextMenu, handleKeyPress]);

  const requestFullscreen = useCallback(async () => {
    const el = document.documentElement;
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: 'hide' });
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      } else if (el.msRequestFullscreen) {
        el.msRequestFullscreen();
      }
      setFullscreenPrompt(false);
    } catch (err) {
      setFullscreenPrompt(true);
    }
  }, []);

  useEffect(() => {
    requestFullscreen();
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && examActiveRef.current) {
        requestFullscreen();
        swal("Fullscreen Required", "Fullscreen will remain enabled during the exam.", "warning");
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [requestFullscreen]);

  const handleSubmit = useCallback(async () => {
    sendLogsToServer();
    examActiveRef.current = false;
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
        opacity: 0.1;
        z-index: 1;
      }
      
      .exam-container-pseudo::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-image: 
          linear-gradient(rgba(0, 212, 170, 0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 212, 170, 0.03) 1px, transparent 1px);
        background-size: 50px 50px;
        z-index: 1;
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
  }, [mins_left, secs_left, getPreviousLogs, handleSubmit]);

  if (!location.state?.exam_code || !location.state?.student_name) {
    return <Navigate to="/dashboard" replace />;
  }

  const isTimeUrgent = mins_left <= 5;

  return (
    <div 
      className="exam-container-pseudo"
      ref={examContainerRef}
      style={{
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #000000 100%)',
        minHeight: '100vh',
        padding: '80px 20px 20px',
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gridTemplateRows: '100%',
        gridTemplateAreas: `
          "leftside exam"
        `,
        gap: '20px'
      }}
    >
      {fullscreenPrompt && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '20px',
            maxWidth: '400px',
            textAlign: 'center'
          }}>
            <h3 style={{ margin: '0 0 10px 0' }}>Enter Full Screen</h3>
            <p style={{ margin: '0 0 15px 0', color: '#666' }}>
              Full screen is required during the exam. Click below to continue.
            </p>
            <button
              type="button"
              onClick={requestFullscreen}
              style={{
                background: '#06b6d4',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 16px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Enter Full Screen
            </button>
          </div>
        </div>
      )}
      {/* Header Section */}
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
            gridTemplateColumns: '1fr auto',
            gridTemplateRows: 'auto auto',
            gridTemplateAreas: `
              "info timer"
              "instructions exit"
            `,
            alignItems: 'start',
            gap: '15px'
          }}
        >
          {/* Candidate Info */}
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
          </div>

          {/* Timer Section */}
          <div style={{ gridArea: 'timer', textAlign: 'center' }}>
            <h3
              style={{
                margin: '0 0 5px 0',
                fontSize: '1rem',
                color: '#666666',
                fontWeight: '600'
              }}
            >
              Time Remaining
            </h3>
            <div 
              className={isTimeUrgent ? 'timer-urgent' : ''}
              style={{
                fontSize: '2rem',
                fontWeight: '800',
                fontFamily: 'monospace',
                color: isTimeUrgent ? '#ff6b6b' : '#1a1a1a',
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
              }}
            >
              {String(mins_left).padStart(2, '0')}:{String(secs_left).padStart(2, '0')}
            </div>
            {isTimeUrgent && (
              <p style={{
                margin: '5px 0 0 0',
                color: '#ff6b6b',
                fontWeight: '600',
                fontSize: '0.8rem'
              }}>
                ⚠️ Time is running out!
              </p>
            )}
          </div>

          {/* Instructions */}
          <div style={{ gridArea: 'instructions' }}>
            <h4 style={{
              margin: '0 0 8px 0',
              fontSize: '1rem',
              fontWeight: '700',
              color: '#1a1a1a'
            }}>
              Important Instructions
            </h4>
            <p style={{
              margin: 0,
              fontSize: '0.8rem',
              color: '#666666',
              lineHeight: '1.5',
              // maxWidth: '500px',
            }}>
              🔒 Your session is being monitored. Avoid tab switching, right-clicking, or using Ctrl/Alt keys.<br />
              📹 Keep your face visible to the camera at all times.<br />
              📱 Remove any prohibited objects from view.
            </p>
          </div>        

          {/* Exit Button */}
          <div style={{ gridArea: 'exit', justifySelf: 'end', alignSelf: 'center' }}>
            <button
              type="button"
              onClick={handleSubmit}
              style={{
                zIndex: 1000,
                background: 'linear-gradient(45deg, #ff6b6b, #ffa726)',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                padding: '12px 24px',
                fontSize: '14px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(255, 107, 107, 0.3)',
                position: 'relative',
                overflow: 'hidden',
                minWidth: '120px'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 25px rgba(255, 107, 107, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(255, 107, 107, 0.3)';
              }}
            >
              Exit Exam
            </button>
          </div>
        </div>

        {/* Camera Detection */}
        <div 
          style={{
            // gridArea: 'detection',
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
            minHeight: 0
          }}>
            <Detection 
              FaceNotVisible={update_face_not_visible}
              MultipleFacesVisible={update_multiple_faces_visible}
              MobilePhone={update_mobile_phone_found}
              ProhibitedObject={update_prohibited_object_found}
              BaselineDescriptor={location.state?.preverify_face_descriptor}
              IdentityMismatch={update_identity_mismatch}
            />
          </div>
        </div>
      </div>

      {/* Exam Portal */}
      <div 
        style={{
          gridArea: 'exam',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '15px',
          padding: '20px',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          position: 'relative',
          zIndex: 2,
          animation: 'slideInUp 1.0s ease-out',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <h4 style={{
          margin: '0 0 15px 0',
          fontSize: '1.1rem',
          fontWeight: '700',
          color: '#1a1a1a',
          textAlign: 'center'
        }}>
          Exam Portal
        </h4>
        
        <iframe
          src={location.state?.exam_link}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            borderRadius: '12px',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
          }}
          title="Exam"
        />
      </div>
    </div>
  );
}

export default TestPage;
