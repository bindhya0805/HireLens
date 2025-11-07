import { useState, useEffect } from "react";
import TextField from "@mui/material/TextField";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import API from "../../actions/axios";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useDispatch } from "react-redux";
import { logoutUser } from "../../actions/authActions";

const CandidateDashboard = ({ name, student_email }) => {
  const [exam_code, setExamCode] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .candidate-dashboard input:focus, 
      .candidate-dashboard input {
        border-bottom: 0 !important;
        box-shadow: none !important;
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const textFieldStyles = {
    '& .MuiInputLabel-root': {
      display: 'none'
    },
    '& .MuiInputBase-root': {
      backgroundColor: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '12px 16px',
      fontSize: '14px',
      transition: 'all 0.2s',
      '&:hover': { 
        borderColor: '#d1d5db',
        backgroundColor: '#fafafa'
      },
      '&.Mui-focused': {
        borderColor: '#7c3aed',
        backgroundColor: '#fff',
        boxShadow: '0 0 0 3px rgba(124,58,237,0.1)'
      }
    },
    '& .MuiOutlinedInput-root fieldset': { border: 'none' },
    '& input': {
      padding: '0 !important',
      '&::placeholder': {
        color: '#9ca3af',
        opacity: 1
      }
    }
  };

  const checkExamCode = () => {
    API.get(`/api/exams/examByCode?exam_code=${exam_code}`)
      .then(function (response) {
        let date_string = response.data.date_time_start;
        const exam_date_time_start = new Date(date_string);
        const exam_date_time_end = moment(exam_date_time_start)
          .add(response.data.duration, "m")
          .toDate();
        const curr_date_time = new Date();

        if (curr_date_time >= exam_date_time_start && curr_date_time < exam_date_time_end) {
          const diff = Math.abs(exam_date_time_end - curr_date_time);
          const diff_mins = Math.floor(diff / 1000 / 60);
          const diff_secs = Math.floor(diff / 1000) % 60;
          setError("Starting exam");
          let data = {
            exam_code: exam_code,
            student_name: name,
            student_email: student_email,
            exam_link: response.data.exam_link,
            prof_email: response.data.prof_email,
            mins_left: diff_mins,
            secs_left: diff_secs
          };
          navigate("/pre-verify", { state: data });
        } else if (curr_date_time >= exam_date_time_end) {
          setError("Exam has already ended");
        } else {
          setError("Exam has not started now");
        }
      })
      .catch(function (error) {
        console.log(error);
        setError("Exam code is invalid");
      });
  };

  // Icon components (simple SVG)
  const CameraIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
      <circle cx="12" cy="13" r="4"/>
    </svg>
  );

  const MonitorIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
      <line x1="8" y1="21" x2="16" y2="21"/>
      <line x1="12" y1="17" x2="12" y2="21"/>
    </svg>
  );

  const ShieldIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  );

  const AlertIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  );

  const CheckIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="9 12 12 15 16 10"/>
    </svg>
  );

  const GlobeIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="2" y1="12" x2="22" y2="12"/>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
  );

  return (
    <div
      className="candidate-dashboard"
      style={{
        minHeight: "100vh",
        background: "#f9fafb",
        padding: "40px 24px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      <div>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', position: 'absolute'}}>            
          <img 
            src="/hirelens.png" 
            alt="Hirelens Logo" 
            style={{
              height: '70px',
              width: 'auto',
              filter: 'none',
              transition: 'all 0.3s ease'
            }}
          />
        </div>
        {/* Logout Button */}
        <div style={{ position: 'absolute', right: 24, top: 24 }}>
          <button
            onClick={() => { dispatch(logoutUser()); navigate('/login'); }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#ef4444',
              color: '#ffffff',
              border: 'none',
              borderRadius: 8,
              padding: '10px 14px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 10px rgba(239,68,68,0.25)',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.05)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.filter = 'none'; }}
            aria-label="Logout"
          >
            <LogoutRoundedIcon fontSize="small" />
            Logout
          </button>
        </div>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <h1 style={{ 
            margin: 0, 
            fontSize: 32, 
            fontWeight: 600,
            color: "#111827",
            letterSpacing: "-0.5px"
          }}>
            Welcome to Your Exam
          </h1>
          <p style={{ 
            marginTop: 8, 
            color: "#6b7280",
            fontSize: 15
          }}>
            Enter your exam code below to begin your proctored assessment
          </p>
        </div>

        {/* Main Grid */}
        <div
          style={{
            display: "grid",
            // Make right column wider than left
            gridTemplateColumns: "0.8fr 2fr",
            gap: 24,
            alignItems: "start",
          }}
        >
          {/* Left Column - Exam Code Entry */}
          <div style={{
            background: "#ffffff",
            borderRadius: 16,
            padding: 32,
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #e5e7eb"
          }}>
            <h2 style={{ 
              margin: "0 0 8px 0", 
              fontSize: 18, 
              fontWeight: 600,
              color: "#111827"
            }}>
              Enter Exam Code
            </h2>
            <p style={{ 
              margin: "0 0 24px 0", 
              color: "#6b7280", 
              fontSize: 14,
              lineHeight: 1.5
            }}>
              You should have received this code from your examiner
            </p>

            <TextField
              autoFocus
              variant="outlined"
              id="exam_code"
              type="text"
              fullWidth
              required
              value={exam_code}
              onChange={(e) => setExamCode(e.target.value)}
              placeholder="e.g., ABC123"
              InputProps={{ disableUnderline: true, className: "browser-default" }}
              sx={textFieldStyles}
            />

            <button
              onClick={checkExamCode}
              style={{
                marginTop: 16,
                width: "100%",
                padding: "14px 24px",
                borderRadius: 8,
                border: "none",
                color: "white",
                fontWeight: 600,
                fontSize: 15,
                cursor: "pointer",
                background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                boxShadow: "0 4px 12px rgba(124,58,237,0.3)",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 6px 16px rgba(124,58,237,0.4)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(124,58,237,0.3)";
              }}
            >
              Start Exam
              <span style={{ fontSize: 18 }}>→</span>
            </button>

            {error && (
              <div
                style={{
                  marginTop: 16,
                  padding: "12px 16px",
                  borderRadius: 8,
                  backgroundColor:
                    error === "Starting exam" ? "#f0fdf4" : "#fef2f2",
                  border: `1px solid ${
                    error === "Starting exam" ? "#bbf7d0" : "#fecaca"
                  }`,
                  color: error === "Starting exam" ? "#166534" : "#991b1b",
                  fontSize: 14,
                  fontWeight: 500,
                  textAlign: "center",
                }}
              >
                {error}
              </div>
            )}

            {/* Checklist */}
            <div style={{ marginTop: 32 }}>
              <h3 style={{ 
                margin: "0 0 16px 0", 
                fontSize: 15, 
                fontWeight: 600,
                color: "#111827"
              }}>
                Before you begin:
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  "Ensure you're in a quiet, well-lit room",
                  "Check your camera and microphone work",
                  "Close all other tabs and applications",
                  "Have a valid ID ready for verification"
                ].map((item, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <div style={{ color: "#10b981", flexShrink: 0, marginTop: 2 }}>
                      <CheckIcon />
                    </div>
                    <span style={{ color: "#374151", fontSize: 14, lineHeight: 1.6 }}>
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Information Cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Camera Monitoring */}
            <div style={{
              background: "#ede9fe",
              borderRadius: 12,
              padding: 20,
              border: "1px solid #ddd6fe"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  background: "#7c3aed",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff"
                }}>
                  <CameraIcon />
                </div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#111827" }}>
                  Camera Monitoring
                </h3>
              </div>
              <p style={{ margin: 0, color: "#4b5563", fontSize: 14, lineHeight: 1.6 }}>
                Your camera will be active throughout the exam to ensure exam integrity. Make sure your face is clearly visible at all times.
              </p>
            </div>

            {/* Screen Activity */}
            <div style={{
              background: "#fce7f3",
              borderRadius: 12,
              padding: 20,
              border: "1px solid #fbcfe8"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  background: "#ec4899",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff"
                }}>
                  <MonitorIcon />
                </div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#111827" }}>
                  Screen Activity
                </h3>
              </div>
              <p style={{ margin: 0, color: "#4b5563", fontSize: 14, lineHeight: 1.6 }}>
                Tab switching and suspicious keyboard activity will be logged. Stay focused on your exam tab only.
              </p>
            </div>

            {/* AI Proctoring */}
            <div style={{
              background: "#d1fae5",
              borderRadius: 12,
              padding: 20,
              border: "1px solid #a7f3d0"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  background: "#10b981",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff"
                }}>
                  <ShieldIcon />
                </div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#111827" }}>
                  AI Proctoring
                </h3>
              </div>
              <p style={{ margin: 0, color: "#4b5563", fontSize: 14, lineHeight: 1.6 }}>
                Our system detects multiple faces, mobile phones, and other prohibited items. Keep your exam space clear.
              </p>
            </div>

            {/* Important Warning */}
            <div style={{
              background: "#fef3c7",
              borderRadius: 12,
              padding: 20,
              border: "1px solid #fde68a"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  background: "#f59e0b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff"
                }}>
                  <AlertIcon />
                </div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#111827" }}>
                  Important:
                </h3>
              </div>
              <p style={{ margin: 0, color: "#78350f", fontSize: 14, lineHeight: 1.6 }}>
                Any violations detected during the exam will be flagged and may affect your results. Please maintain exam integrity throughout the session.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;