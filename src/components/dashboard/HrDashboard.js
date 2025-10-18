import { useState, useEffect } from "react";
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import swal from 'sweetalert';
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../../actions/axios.js";
import { LogsTable } from "./LogsTable.js";

const HrDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = useSelector(state => state.auth);
  const prof_email = auth.user?.email || "";

  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [exam_link, setExamLink] = useState("");
  const [date_time_start, setDateTimeStart] = useState(null);
  const [duration, setDuration] = useState(0);
  const [exam_code, setExamCode] = useState("");
  const [student_email, setStudentEmail] = useState("");
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(false);

  const [codes, setCodes] = useState([]);
  const [codesLoading, setCodesLoading] = useState(false);
  const [codesError, setCodesError] = useState("");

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
      
      .prof-container-pseudo::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(circle at 20% 80%, #06b6d4 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, #6366f1 0%, transparent 50%);
        opacity: 0.12;
        z-index: 1;
      }
      
      .prof-container-pseudo::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-image: 
          linear-gradient(rgba(6, 182, 212, 0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(99, 102, 241, 0.04) 1px, transparent 1px);
        background-size: 50px 50px;
        z-index: 1;
      }
      
      .prof-button-pseudo::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(6, 182, 212, 0.35), transparent);
        transition: left 0.5s;
      }
      
      .prof-button-pseudo:hover::before {
        left: 100%;
      }
      
      .prof-button-pseudo:hover {
        transform: translateY(-1px);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
      }
      
      .prof-button-pseudo:active {
        transform: translateY(0);
      }
      
      .dialog-button-pseudo {
        background: linear-gradient(90deg, #06b6d4, #00d4aa) !important;
        color: #0b1020 !important;
        border: none !important;
        border-radius: 10px !important;
        padding: 10px 24px !important;
        font-weight: 700 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.08em !important;
        transition: transform 0.2s ease, box-shadow 0.2s ease !important;
        margin: 0 6px !important;
        box-shadow: 0 10px 20px rgba(0, 212, 170, 0.35) !important;
      }
      
      .dialog-button-pseudo:hover {
        transform: translateY(-1px) !important;
        box-shadow: 0 12px 24px rgba(0, 0, 0, 0.25) !important;
      }
      
      .dialog-button-secondary {
        background: transparent !important;
        color: #0b1020 !important;
        border: 2px solid rgba(0,0,0,0.15) !important;
        box-shadow: 0 8px 16px rgba(0,0,0,0.1) !important;
      }
      
      .dialog-button-secondary:hover {
        background: rgba(0,0,0,0.03) !important;
      }
      
      .generate-button-pseudo {
        background: linear-gradient(90deg, #06b6d4, #00d4aa) !important;
        color: #0b1020 !important;
        border: none !important; 
        border-radius: 10px !important;
        padding: 12px 24px !important;
        font-weight: 700 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.08em !important;
        transition: transform 0.2s ease, box-shadow 0.2s ease !important;
        margin-top: 18px !important;
        box-shadow: 0 10px 20px rgba(0, 212, 170, 0.35) !important;
      }
      
      .generate-button-pseudo:hover {
        transform: translateY(-1px) !important;
        box-shadow: 0 12px 24px rgba(0, 0, 0, 0.25) !important;
      }
      
      .MuiDialog-paper {
        background: rgba(255, 255, 255, 0.96) !important;
        backdrop-filter: blur(24px) !important;
        border: 1px solid rgba(6, 182, 212, 0.12) !important;
        border-radius: 20px !important;
        color: #0b1020 !important;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25) !important;
      }
      
      .MuiDialogTitle-root {
        color: #0b1020 !important;
        background: linear-gradient(45deg, #0b1020, #0e1a2b, #06b6d4);
        -webkit-background-clip: text !important;
        -webkit-text-fill-color: transparent !important;
        font-weight: 800 !important;
        font-family: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif' !important;
        font-size: 1.6rem !important;
        text-align: center !important;
        padding: 20px 24px 10px !important;
      }
      
      .MuiDialogContent-root {
        padding: 20px 30px !important;
      }
      
      .MuiDialogContentText-root {
        color: #64748b !important;
        font-size: 1rem !important;
        margin-bottom: 25px !important;
        text-align: center !important;
      }
      
      .MuiDialogActions-root {
        padding: 15px 30px 25px !important;
        justify-content: center !important;
        gap: 10px !important;
      }
      
      .MuiTextField-root .MuiInputLabel-root {
        color: #64748b !important;
        font-weight: 500 !important;
      }
      
      .MuiTextField-root .MuiInputLabel-root.Mui-focused {
        color: #06b6d4 !important;
      }
      
      .MuiTextField-root .MuiInput-root {
        color: #0b1020 !important;
        font-size: 16px !important;
      }
      
      .MuiTextField-root .MuiInput-underline:before {
        border-bottom: none !important;
      }
      
      .MuiTextField-root .MuiInput-underline:hover:not(.Mui-disabled):before {
        border-bottom: none !important;
      }
      
      .MuiTextField-root .MuiInput-underline:after {
        border-bottom: none !important;
      }
      
      .MuiTextField-root .MuiInput-root.Mui-focused {
        background-color: rgba(6, 182, 212, 0.02) !important;
      }
      
      .MuiTextField-root .MuiOutlinedInput-root {
        border: none !important;
      }
      
      .MuiTextField-root .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline {
        border: none !important;
      }
      
      .MuiTextField-root .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline {
        border: none !important;
      }
      
      .MuiTextField-root .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline {
        border: none !important;
      }
      
      .date-picker-container {
        margin-bottom: 20px !important;
        position: relative;
      }
      
      .date-picker-label {
        position: absolute;
        top: -8px;
        left: 0;
        font-size: 12px;
        color: #64748b;
        font-weight: 500;
        background: rgba(255, 255, 255, 0.96);
        padding: 0 4px;
        z-index: 1;
      }
      
      .date-picker-label.focused {
        color: #06b6d4 !important;
      }
      
      @media (max-width: 768px) {
        .responsive-container {
          padding: 10px !important;
        }
        
        .responsive-card {
          padding: 30px 20px !important;
        }
        
        .responsive-title {
          font-size: 2rem !important;
        }
        
        .MuiDialogContent-root {
          padding: 15px 20px !important;
        }
        
        .MuiDialogActions-root {
          padding: 15px 20px 20px !important;
        }
      }
    `;
    document.head.appendChild(style);

    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  useEffect(() => {
    if (location?.state?.openCreateExam) {
      setExamDialogOpen(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  const closeExamDialog = () => {
    setName("");
    setExamLink("");
    setDateTimeStart(null);
    setDuration(0);
    setExamCode("");
    setStudentEmail("");
    setErrorText("");
    setExamDialogOpen(false);
  };

  const isUrl = (s) => {
    const regexp = /^(ftp|http|https):\/\/[^ "]+$/;
    return regexp.test(s);
  };

  const fetchExamCodes = async() => {
    setCodesLoading(true);
    setCodesError("");
    try {
      const response = await API.get(`/api/exams/myExamCodes`);
      setCodes(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setCodesError("Failed to load your exam codes");
    } finally {
      setCodesLoading(false);
    }
  };

  useEffect(() => {
    fetchExamCodes();
  }, []);

  const createExam = async () => {
    setLoading(true);
    setErrorText("");
    if (name === "") {
      setErrorText("Name of Exam cannot be empty");
      return;
    }
    if (exam_link === "") {
      setErrorText("Exam Link cannot be empty");
      return;
    }
    if (!isUrl(exam_link)) {
      setErrorText("Exam Link must be a valid url");
      return;
    }
    if (duration === 0) {
      setErrorText("Duration cannot be 0");
      return;
    }
    if (exam_code === "") {
      setErrorText("Click Generate exam code to get an exam code first");
      return;
    }
    if (student_email === "") {
      setErrorText("Student email cannot be empty");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(student_email)) {
      setErrorText("Please enter a valid email address");
      return;
    }
    const current_date_time = new Date();
    if (date_time_start < current_date_time) {
      setErrorText("Please select a date and time of the future");
      return;
    }

    try {
      const response = await API.post(`/api/exams/createExam`, {
        name,
        exam_link,
        date_time_start,
        duration,
        exam_code,
        prof_email,
        student_email,
      });

      if (response.status === 200) {
        swal("Exam has been created. Your exam code has been copied to your clipboard, please share it with the students.");
        fetchExamCodes();
      }
    } catch (error) {
      swal("Some error occurred in creating the exam");
    } finally {
      setLoading(false);
      closeExamDialog();
    }
  };

  const generateCode = () => {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const length = 5;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    setExamCode(result);
    navigator.clipboard.writeText(result);
  };

  return (
    <div
      className="prof-container-pseudo responsive-container"
      style={{
        background:
          'radial-gradient(1000px 500px at -200px -200px, rgba(6,182,212,0.15) 0%, rgba(6,182,212,0) 60%), radial-gradient(1000px 500px at 120% 120%, rgba(99,102,241,0.12) 0%, rgba(99,102,241,0) 60%), linear-gradient(135deg, #0b1020 0%, #0e1a2b 45%, #0a1420 100%)',
        minHeight: '100vh',
        padding: '20px',
        position: 'relative',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '30px',
        paddingTop: '80px',
      }}
    >
      <div
        className="responsive-card"
        style={{
          background: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(24px)',
          borderRadius: '20px',
          padding: '30px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.12)',
          border: '1px solid rgba(6, 182, 212, 0.12)',
          width: '100%',
          maxWidth: '1200px',
          color: '#0b1020',
          position: 'relative',
          zIndex: 2,
          animation: 'slideInUp 0.8s ease-out',
          textAlign: 'center',
        }}
      >
        <LogsTable codes={codes} codesLoading={codesLoading} codesError={codesError} fetchExamCodes={fetchExamCodes} />
      </div>

      <Dialog
        open={examDialogOpen}
        onClose={closeExamDialog}
        aria-labelledby="form-dialog-title"
        repositionOnUpdate={false}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle id="form-dialog-title">Create New Exam</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Enter details for the interview. Press Generate to create an exam code and share it with candidates.
          </DialogContentText>

          <TextField
            autoFocus
            margin="dense"
            variant="standard"
            id="name"
            label="Interview Name"
            type="text"
            fullWidth
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Interview Level 1"
          />

          <TextField
            id="examLink"
            name="examLink"
            label="Interview Link"
            margin="dense"
            variant="standard"
            value={exam_link}
            onChange={(e) => setExamLink(e.target.value)}
            required
            fullWidth
            placeholder="https://example.com/exam"
          />

          <TextField
            id="studentEmail"
            name="studentEmail"
            label="Candidate Email"
            margin="dense"
            variant="standard"
            type="email"
            value={student_email}
            onChange={(e) => setStudentEmail(e.target.value)}
            required
            fullWidth
            placeholder="candidate@example.com"
          />

          <div style={{ marginBottom: '20px', marginTop: '15px' }}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DateTimePicker
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="standard"
                    margin="dense"
                    fullWidth
                    placeholder="Pick date & time"
                    InputProps={{
                      ...params.InputProps,
                      style: { fontSize: '16px' }
                    }}
                  />
                )}
                label="Interview Date & Time *"
                value={date_time_start}
                onChange={(newValue) => setDateTimeStart(newValue)}
                disablePast
              />
            </LocalizationProvider>
          </div>

          <TextField
            id="duration"
            name="duration"
            label="Duration (minutes)"
            margin="dense"
            variant="standard"
            type="number"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            required
            fullWidth
            placeholder="60"
          />

          <TextField
            id="exam_code"
            name="exam_code"
            label="Generated Interview Code"
            margin="dense"
            variant="standard"
            value={exam_code}
            disabled
            fullWidth
            placeholder="Click Generate to create code"
          />

          {errorText && (
            <div style={{
              color: "#ff4757",
              marginTop: '15px',
              padding: '10px',
              background: 'rgba(255, 71, 87, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(255, 71, 87, 0.2)',
              textAlign: 'center',
              fontWeight: '500'
            }}>
              {errorText}
            </div>
          )}

          <div style={{ textAlign: 'center' }}>
            <Button
              onClick={generateCode}
              className="generate-button-pseudo"
            >
              Generate Exam Code
            </Button>
          </div>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={closeExamDialog}
            className="dialog-button-pseudo dialog-button-secondary"
          >
            Cancel
          </Button>
          <Button
            onClick={createExam}
            className="dialog-button-pseudo"
          >
            {loading ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <img
                  src="/icons/loading-circle.svg"
                  alt="Loading"
                  style={{ width: 20, height: 20, marginRight: 8 }}
                />
                Creating Exam...
              </span>
            ) : (
              'Create Exam'
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default HrDashboard;
