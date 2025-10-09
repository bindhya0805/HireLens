import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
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
import { logoutUser } from "../../actions/authActions";
import LogsTable from "./LogsTable.js"
import { connect } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import API_BASE_URL from "../../config/api";

function ProfDashboard(props) {
  const location = useLocation();
  const navigate = useNavigate();
  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [exam_link, setExamLink] = useState("");
  const [date_time_start, setDateTimeStart] = useState(null);
  const [duration, setDuration] = useState(0);
  const [exam_code, setExamCode] = useState("");
  const [student_email, setStudentEmail] = useState("");
  const [errorText, setErrorText] = useState("");
  const [exam_code_search, setExamCodeSearch] = useState("");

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
        background: radial-gradient(circle at 20% 80%, #00d4aa 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, #00a8ff 0%, transparent 50%);
        opacity: 0.1;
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
          linear-gradient(rgba(0, 212, 170, 0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 212, 170, 0.03) 1px, transparent 1px);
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
        background: linear-gradient(90deg, transparent, rgba(0, 212, 170, 0.3), transparent);
        transition: left 0.5s;
      }
      
      .prof-button-pseudo:hover::before {
        left: 100%;
      }
      
      .prof-button-pseudo:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        background: linear-gradient(45deg, #2d2d2d, #000000) !important;
      }
      
      .prof-button-pseudo:active {
        transform: translateY(0);
      }
      
      .dialog-button-pseudo {
        background: linear-gradient(45deg, #000000, #2d2d2d) !important;
        color: white !important;
        border: none !important;
        border-radius: 8px !important;
        padding: 8px 20px !important;
        font-weight: 600 !important;
        text-transform: uppercase !important;
        letter-spacing: 1px !important;
        transition: all 0.3s ease !important;
        margin: 0 5px !important;
      }
      
      .dialog-button-pseudo:hover {
        transform: translateY(-1px) !important;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3) !important;
        background: linear-gradient(45deg, #2d2d2d, #00d4aa) !important;
      }
      
      .dialog-button-secondary {
        background: linear-gradient(45deg, #666666, #999999) !important;
        color: white !important;
      }
      
      .dialog-button-secondary:hover {
        background: linear-gradient(45deg, #999999, #666666) !important;
      }
      
      .generate-button-pseudo {
        background: linear-gradient(45deg, #00d4aa, #00a8ff) !important;
        color: white !important;
        border: none !important; 
        border-radius: 8px !important;
        padding: 10px 20px !important;
        font-weight: 600 !important;
        text-transform: uppercase !important;
        letter-spacing: 1px !important;
        transition: all 0.3s ease !important;
        margin-top: 15px !important;
      }
      
      .generate-button-pseudo:hover {
        transform: translateY(-2px) !important;
        box-shadow: 0 8px 20px rgba(0, 212, 170, 0.3) !important;
        background: linear-gradient(45deg, #00a8ff, #00d4aa) !important;
      }
      
      .MuiDialog-paper {
        background: rgba(255, 255, 255, 0.95) !important;
        backdrop-filter: blur(20px) !important;
        border: 1px solid rgba(0, 0, 0, 0.1) !important;
        border-radius: 20px !important;
        color: #1a1a1a !important;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3) !important;
      }
      
      .MuiDialogTitle-root {
        color: #1a1a1a !important;
        background: linear-gradient(45deg, #000000, #2d2d2d, #00d4aa);
        -webkit-background-clip: text !important;
        -webkit-text-fill-color: transparent !important;
        font-weight: 700 !important;
        font-family: 'Roboto, monospace' !important;
        font-size: 1.5rem !important;
        text-align: center !important;
        padding: 20px 24px 10px !important;
      }
      
      .MuiDialogContent-root {
        padding: 20px 30px !important;
      }
      
      .MuiDialogContentText-root {
        color: #666666 !important;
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
        color: #666666 !important;
        font-weight: 500 !important;
      }
      
      .MuiTextField-root .MuiInputLabel-root.Mui-focused {
        color: #00d4aa !important;
      }
      
      .MuiTextField-root .MuiInput-root {
        color: #1a1a1a !important;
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
        background-color: rgba(0, 212, 170, 0.02) !important;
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
        color: #666666;
        font-weight: 500;
        background: rgba(255, 255, 255, 0.95);
        padding: 0 4px;
        z-index: 1;
      }
      
      .date-picker-label.focused {
        color: #00d4aa !important;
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

  // Open Create Exam dialog when navigated with state from Navbar
  useEffect(() => {
    if (location?.state?.openCreateExam) {
      setExamDialogOpen(true);
      // Clear the state so refreshes or revisits don't auto-open again
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  function openExamDialog(){
      setExamDialogOpen(true);
  }

  function closeExamDialog(){
      setName("");
      setExamLink("");
      // Reset to empty so the field is cleared next open
      setDateTimeStart(null);
      setDuration(0);
      setExamCode("");
      setStudentEmail("");
      setErrorText("");
      setExamDialogOpen(false);
  }

  function isUrl(s) {
      var regexp = /^(ftp|http|https):\/\/[^ "]+$/;
      return regexp.test(s);
  }
  
  function createExam(){
      if(name===""){
          setErrorText("Name of Exam cannot be empty");
          return;
      }
      if(exam_link===""){
          setErrorText("Exam Link cannot be empty");
          return;
      }
      if(!isUrl(exam_link)){
          setErrorText("Exam Link must be a valid url");
          return;
      }
      if(duration === 0){
          setErrorText("Duration cannot be 0");
          return;
      }
      if(exam_code===""){
          setErrorText("Click Generate exam code to get an exam code first");
          return;
      }
      if(student_email===""){
          setErrorText("Student email cannot be empty");
          return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(!emailRegex.test(student_email)){
          setErrorText("Please enter a valid email address");
          return;
      }
      var current_date_time = new Date();
      if(date_time_start< current_date_time){
        setErrorText("Please select a date and time of the future");
        return;
      }
      
      axios.post(`${API_BASE_URL}/api/exams/createExam`, {
          name: name,
          exam_link: exam_link,
          date_time_start: date_time_start,
          duration: duration,
          exam_code: exam_code,
          prof_email: props.prof_email,
          student_email: student_email,
        })
        .then(function (response) {
            console.log(response);
            swal("Exam has been created. Your exam code has been copied to your clipboard, please share it with the students.");
        })
        .catch(function (error) {
            console.log(error);
            swal("Some error occoured in creating the exam");
        });
      
      closeExamDialog();
  }

  function generateCode(){
      var result = '';
      var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      var charactersLength = characters.length;
      var length = 5;
      for ( var i = 0; i < length; i++ ) {
          result += characters.charAt(Math.floor(Math.random() * charactersLength));
      }
      setExamCode(result);
      navigator.clipboard.writeText(result);
  }

  return (
    <div 
      className="prof-container-pseudo responsive-container" 
      style={{
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #000000 100%)',
        minHeight: '100vh',
        padding: '20px',
        position: 'relative',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '30px'
      }}
    >
      {/* Welcome Card */}
      {/* <div 
        className="responsive-card" 
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '40px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          width: '100%',
          maxWidth: '800px',
          color: '#1a1a1a',
          position: 'relative',
          zIndex: 2,
          animation: 'slideInUp 0.6s ease-out',
          textAlign: 'center'
        }}
      >
        <h1 
          className="responsive-title" 
          style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            marginBottom: '10px',
            background: 'linear-gradient(45deg,rgb(222, 217, 217),rgb(155, 154, 154), #00d4aa)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontFamily: 'Roboto, monospace'
          }}
        >
          <b>Hey there,</b> {props.name?.split(" ")[0]}
        </h1>
        
        <p style={{color: '#666666', fontSize: '1.1rem', marginBottom: '30px', fontWeight: '400'}}>
          You can create a new exam and see the results of previous exams.
        </p>
        
      </div> */}

      {/* Exam Code Search Card */}
      <div 
        className="responsive-card" 
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '30px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          width: '100%',
          maxWidth: '1200px',
          color: '#1a1a1a',
          position: 'relative',
          zIndex: 2,
          animation: 'slideInUp 0.8s ease-out',
          textAlign: 'center'
        }}
      >
        
        <div style={{
          background: 'rgba(0, 0, 0, 0.03)',
          borderRadius: '15px',
          padding: '20px',
          border: '1px solid rgba(0, 0, 0, 0.1)'
        }}>
          <LogsTable exam_code={exam_code_search} prof_email={props.prof_email}/>
        </div>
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
            required={true}
            value={name}
            onChange={(e)=>setName(e.target.value)}
            placeholder="e.g., Interview Level 1"
          />
          
          <TextField
            id="examLink"
            name="examLink"
            label="Interview Link"
            margin="dense"
            variant="standard"
            value={exam_link}
            onChange={(e)=> setExamLink(e.target.value)}
            required={true}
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
            onChange={(e)=> setStudentEmail(e.target.value)}
            required={true}
            fullWidth
            placeholder="candidate@example.com"
          />
          
          <div style={{marginBottom: '20px', marginTop: '15px'}}>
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
                onChange={(newValue) => {
                  setDateTimeStart(newValue);
                }}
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
            onChange={(e)=> setDuration(e.target.value)}
            required={true}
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
            disabled={true}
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
          
          <div style={{textAlign: 'center'}}>
            <Button 
              onClick={generateCode} 
              className="generate-button-pseudo"
              disabled={false}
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
            Create Exam
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

ProfDashboard.propTypes = {
    logoutUser: PropTypes.func.isRequired,
    auth: PropTypes.object.isRequired
};

const mapStateToProps = state => ({
  auth: state.auth
});

export default connect(
  mapStateToProps,
  { logoutUser }
)(ProfDashboard);
