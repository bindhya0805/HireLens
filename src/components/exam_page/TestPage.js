import { useState, useEffect, useCallback } from 'react';
import Detection from './Object_Detection';
import swal from 'sweetalert';
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import axios from 'axios';
import API_BASE_URL from "../../config/api";

function TestPage() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // State variables for exam details
  // const [exam_code, setExamCode] = useState(location.state?.exam_code || "");
  // const [student_name, setStudentName] = useState(location.state?.student_name || "");
  // const [exam_link, setExamLink] = useState(location.state?.exam_link || "");
  // const [prof_email, setProfEmail] = useState(location.state?.prof_email || "");
  // const [student_email, setStudentEmail] = useState(location.state?.student_email || "");
  const [mins_left, setMinsLeft] = useState(location.state?.mins_left || 0);
  const [secs_left, setSecsLeft] = useState(location.state?.secs_left || 0);

  // Initial state is derived via useState defaults above; no extra effect needed
  
  // State variables for proctoring flags
  const [face_not_visible, setFaceNotVisible] = useState(false);
  const [multiple_faces_visible, setMultipleFacesVisible] = useState(false);
  const [mobile_phone_found, setMobilePhoneFound] = useState(false);
  const [prohibited_object_found, setProhibitedObjectFound] = useState(false);
  const [tab_change_count, setTabChangeCount] = useState(0);
  const [key_press_count, setKeyPressCount] = useState(0);

  // Helper functions to update detection states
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

  const sendLogsToServer = useCallback(() => {
    axios.post(`${API_BASE_URL}/api/logs/update`, { // Updated
      exam_code: location.state?.exam_code,
      student_name: location.state?.student_name,
      student_email: location.state?.student_email,
      key_press_count: key_press_count,
      tab_change_count: tab_change_count,
      mobile_found: mobile_phone_found,
      face_not_visible: face_not_visible,
      prohibited_object_found: prohibited_object_found,
      multiple_faces_found: multiple_faces_visible,
    })
      .then(function (response) {
        console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });
  }, [location.state?.exam_code, location.state?.student_name, location.state?.student_email, key_press_count, tab_change_count, mobile_phone_found, face_not_visible, prohibited_object_found, multiple_faces_visible]);

    const getPreviousLogs = useCallback(() => {
      axios.get(`${API_BASE_URL}/api/logs/logByEmail?exam_code=${location.state?.exam_code}&student_email=${location.state?.student_email}`) // Updated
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

  // Event handlers
  const handleVisibilityChange = () => {
    if (document.hidden) {
      setTabChangeCount(prev => prev + 1);
      swal("Tab Switch Detected", "Action has been Recorded", "error");
    }
  };

  const handleContextMenu = (event) => {
    event.preventDefault();
    swal("Right Click Disabled", "Action has been Recorded", "error");
  };

  const handleKeyPress = (event) => {
    if (event.ctrlKey || event.altKey) {
      event.preventDefault();
      setKeyPressCount(prev => prev + 1);
      swal("Prohibited Key Press", "Action has been Recorded", "error");
    }
  };

    // Handle exam submission
  const handleSubmit = useCallback(() => {
    // Send final logs
    sendLogsToServer();
    
    // Clean up event listeners immediately
    document.removeEventListener('visibilitychange', handleVisibilityChange, false);
    document.removeEventListener('contextmenu', handleContextMenu, false);
    document.removeEventListener('keydown', handleKeyPress, false);
    
    swal("Exam Submitted", "Your exam has been submitted successfully", "success")
      .then(() => {
        navigate('/dashboard');
      });
  }, [sendLogsToServer, navigate]);

  // Setup event listeners and timer
  useEffect(() => {
    // Inject modern CSS styles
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

    // Get previous logs
    getPreviousLogs();

    // Add event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange, false);
    document.addEventListener('contextmenu', handleContextMenu, false);
    document.addEventListener('keydown', handleKeyPress, false);

    // Timer countdown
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

    // Cleanup function
    return () => {
      document.head.removeChild(style);
      document.removeEventListener('visibilitychange', handleVisibilityChange, false);
      document.removeEventListener('contextmenu', handleContextMenu, false);
      document.removeEventListener('keydown', handleKeyPress, false);
      clearInterval(timer);
    };
  }, [mins_left, secs_left, getPreviousLogs, handleSubmit]);

  // Redirect if no exam data
  if (!location.state?.exam_code || !location.state?.student_name) {
    return <Navigate to="/dashboard" replace />;
  }

  const isTimeUrgent = mins_left <= 5;

  return (
    <div 
      className="exam-container-pseudo"
      style={{
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #000000 100%)',
        minHeight: '100vh',
        padding: '20px',
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gridTemplateRows: 'auto auto 1fr auto',
        gridTemplateAreas: `
          "header header"
          "timer timer"
          "detection exam"
          "instructions exit"
        `,
        gap: '20px'
      }}
    >
      {/* Header Section */}
      <div 
        style={{
          gridArea: 'header',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '15px',
          padding: '20px',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          position: 'relative',
          zIndex: 2,
          animation: 'slideInUp 0.6s ease-out',
          textAlign: 'center'
        }}
      >
        <h2 style={{
          margin: 0,
          fontSize: '1.5rem',
          fontWeight: '700',
          background: 'linear-gradient(45deg, #000000, #2d2d2d, #00d4aa)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          {location.state?.student_name} | Exam ID: {location.state?.exam_code}
        </h2>
      </div>

      {/* Timer Section */}
      <div 
        style={{
          gridArea: 'timer',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '15px',
          padding: '25px',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          position: 'relative',
          zIndex: 2,
          animation: 'slideInUp 0.7s ease-out',
          textAlign: 'center'
        }}
      >
        <h3 style={{
          margin: '0 0 10px 0',
          fontSize: '1.2rem',
          color: '#666666',
          fontWeight: '600'
        }}>
          Time Remaining
        </h3>
        <div 
          className={isTimeUrgent ? 'timer-urgent' : ''}
          style={{
            fontSize: '3rem',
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
            margin: '10px 0 0 0',
            color: '#ff6b6b',
            fontWeight: '600',
            fontSize: '0.9rem'
          }}>
            ⚠️ Time is running out!
          </p>
        )}
      </div>

      {/* Camera Detection */}
      <div 
        style={{
          gridArea: 'detection',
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
          Camera Monitoring
        </h4>
        
        <div style={{
          border: '2px solid rgba(0, 0, 0, 0.1)',
          borderRadius: '12px',
          overflow: 'hidden',
          position: 'relative',
          width: '100%',
          flex: 1
        }}>
          <Detection 
            FaceNotVisible={update_face_not_visible}
            MultipleFacesVisible={update_multiple_faces_visible}
            MobilePhone={update_mobile_phone_found}
            ProhibitedObject={update_prohibited_object_found}
          />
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
            height: '500px',
            border: 'none',
            borderRadius: '12px',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
          }}
          title="Exam"
        />
      </div>

      {/* Instructions */}
      <div 
        style={{
          gridArea: 'instructions',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '15px',
          padding: '20px',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          position: 'relative',
          zIndex: 2,
          animation: 'slideInUp 1.1s ease-out'
        }}
      >
        <h4 style={{
          margin: '0 0 10px 0',
          fontSize: '1.1rem',
          fontWeight: '700',
          color: '#1a1a1a'
        }}>
          Important Instructions
        </h4>
        <p style={{
          margin: 0,
          fontSize: '0.9rem',
          color: '#666666',
          lineHeight: '1.5'
        }}>
          🔒 Your session is being monitored. Avoid tab switching, right-clicking, or using Ctrl/Alt keys.
          📹 Keep your face visible to the camera at all times.
          📱 Remove any prohibited objects from view.
        </p>
      </div>

      {/* Exit Button */}
      {/* <div 
        style={{
          gridArea: 'exit',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'slideInUp 1.2s ease-out'
        }}
      >
        <button
          onClick={handleSubmit}
          style={{
            background: 'linear-gradient(45deg, #ff6b6b, #ffa726)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            padding: '15px 30px',
            fontSize: '16px',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(255, 107, 107, 0.3)',
            position: 'relative',
            overflow: 'hidden',
            minWidth: '150px'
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
      </div> */}
    </div>
  );
}

export default TestPage;
