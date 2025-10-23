import { useState, useEffect } from "react";
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import swal from 'sweetalert';
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../../actions/axios.js";
import { DatePicker } from 'antd';
import dayjs from 'dayjs';
import { LogsTable } from "./LogsTable.js";
import { Box } from "@mui/material";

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
  const [student_email, setStudentEmail] = useState("");
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(false);
  const [datePickerFocused, setDatePickerFocused] = useState(false);
  const [datePickerHovered, setDatePickerHovered] = useState(false);

  const [codes, setCodes] = useState([]);
  const [codesLoading, setCodesLoading] = useState(false);
  const [codesError, setCodesError] = useState("");

  const disabledDate = current => {
    return current && current < dayjs().startOf('day');
  };

  const disabledDateTime = () => ({
    disabledHours: () => {
      const hours = [];
      const currentHour = dayjs().hour();
      for (let i = 0; i < currentHour; i++) {
        hours.push(i);
      }
      return hours;
    },
    disabledMinutes: (selectedHour) => {
      const minutes = [];
      const currentHour = dayjs().hour();
      const currentMinute = dayjs().minute();
      
      if (selectedHour === currentHour) {
        for (let i = 0; i < currentMinute; i++) {
          minutes.push(i);
        }
      }
      return minutes;
    },
  });

  const styles = {
    container: {
      background: 'radial-gradient(1000px 500px at -200px -200px, rgba(6,182,212,0.15) 0%, rgba(6,182,212,0) 60%), radial-gradient(1000px 500px at 120% 120%, rgba(99,102,241,0.12) 0%, rgba(99,102,241,0) 60%), linear-gradient(135deg, #0b1020 0%, #0e1a2b 45%, #0a1420 100%)',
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
    },
    card: {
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
      textAlign: 'center',
    },
    dialogPaper: {
      background: 'rgba(255, 255, 255, 0.96)',
      backdropFilter: 'blur(24px)',
      border: '1px solid rgba(6, 182, 212, 0.12)',
      borderRadius: '20px',
      color: '#0b1020',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)',
    },
    dialogTitle: {
      color: '#0b1020',
      background: 'linear-gradient(45deg, #0b1020, #0e1a2b, #06b6d4)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      fontWeight: 800,
      fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif',
      fontSize: '1.6rem',
      textAlign: 'center',
      padding: '20px 24px 10px',
    },
    dialogContent: {
      padding: '20px 30px',
    },
    dialogActions: {
      padding: '15px 30px 25px',
      justifyContent: 'center',
      gap: '10px',
    },
    primaryButton: {
      background: 'linear-gradient(90deg, #06b6d4, #00d4aa)',
      color: '#0b1020',
      border: 'none',
      borderRadius: '10px',
      padding: '10px 24px',
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      margin: '0 6px',
      boxShadow: '0 10px 20px rgba(0, 212, 170, 0.35)',
      cursor: 'pointer',
    },
    secondaryButton: {
      background: 'transparent',
      color: '#0b1020',
      border: '2px solid rgba(0,0,0,0.15)',
      borderRadius: '10px',
      padding: '10px 24px',
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      margin: '0 6px',
      boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
      cursor: 'pointer',
    },
    textField: {
      marginBottom: '20px',
      '& .MuiInputLabel-root': {
        color: '#64748b',
        fontWeight: 500,
        fontSize: '14px',
        transform: 'translate(12px, -9px) scale(0.75)',
        transformOrigin: 'top left',
        background: 'rgba(255, 255, 255, 0.96)',
        padding: '0 4px',
        zIndex: 1,
      },
      '& .MuiInputLabel-root.Mui-focused': {
        color: '#06b6d4',
      },
      '& .MuiInputBase-root': {
        backgroundColor: '#fafafa',
        border: '1px solid #d9d9d9',
        borderRadius: '6px',
        padding: '4px 11px',
        fontSize: '14px',
        lineHeight: '1.5714285714285714',
        position: 'relative',
        display: 'inline-flex',
        width: '100%',
        minHeight: '32px',
        color: 'rgba(0, 0, 0, 0.88)',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
        transition: 'all 0.2s',
        '&:hover': {
          borderColor: '#4096ff',
          backgroundColor: '#fafafa',
        },
        '&.Mui-focused': {
          borderColor: '#06b6d4',
          outline: '0',
          boxShadow: '0 0 0 2px rgba(6, 182, 212, 0.1)',
          backgroundColor: '#fff',
        },
      },
      '& .MuiInputBase-input': {
        padding: '4px 0',
        height: 'auto',
        minHeight: '22px',
        lineHeight: '1.5714285714285714',
        '&::placeholder': {
          color: '#bfbfbf',
          opacity: 1,
        },
      },
      '& .MuiOutlinedInput-root': {
        '& fieldset': {
          border: 'none',
        },
        '&:hover fieldset': {
          border: 'none',
        },
        '&.Mui-focused fieldset': {
          border: 'none',
        },
      },
      '& .MuiInput-root': {
        '&:before, &:after, &:hover:not(.Mui-disabled):before': {
          borderBottom: '0 !important',
          content: 'none',
        },
      },
      '& .MuiInput-underline': {
        '&:before, &:after, &:hover:not(.Mui-disabled):before': {
          borderBottom: '0 !important',
          content: 'none',
        },
      },
      '& .MuiFilledInput-root': {
        '&:before, &:after, &:hover:not(.Mui-disabled):before': {
          borderBottom: '0 !important',
          content: 'none',
        },
      },
      '& .MuiFilledInput-underline': {
        '&:before, &:after, &:hover:not(.Mui-disabled):before': {
          borderBottom: '0 !important',
          content: 'none',
        },
      },
    },
    datePickerContainer: {
      marginBottom: '20px',
      position: 'relative',
      backgroundColor: datePickerFocused ? '#fff' : '#fafafa',
      border: `1px solid ${datePickerFocused ? '#06b6d4' : (datePickerHovered ? '#4096ff' : '#d9d9d9')}`,
      borderImage: 'none', 
      borderRadius: '6px',
      padding: '4px 11px',
      fontSize: '14px',
      lineHeight: '1.5714285714285714',
      display: 'flex',
      alignItems: 'center',
      width: '100%',
      minHeight: '32px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
      transition: 'all 0.2s',
    },
    datePickerLabel: {
      position: 'absolute',
      top: '-9px',
      left: '12px',
      fontSize: '14px',
      fontWeight: 500,
      transform: 'scale(0.75)',
      transformOrigin: 'top left',
      background: 'rgba(255, 255, 255, 0.96)',
      padding: '0 4px',
      zIndex: 1,
      color: datePickerFocused ? '#06b6d4' : '#64748b',
      transition: 'color 0.2s',
    },
    errorText: {
      color: "#ff4757",
      marginTop: '15px',
      padding: '10px',
      background: 'rgba(255, 71, 87, 0.1)',
      borderRadius: '8px',
      border: '1px solid rgba(255, 71, 87, 0.2)',
      textAlign: 'center',
      fontWeight: '500'
    },
    loadingContent: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    loadingIcon: {
      width: 20,
      height: 20,
      marginRight: 8
    }
  };

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      /* Override Materialize CSS input styles with high specificity */
      .MuiDialog-root input:not([type]):not(.browser-default),
      .MuiDialog-root input[type=text]:not(.browser-default),
      .MuiDialog-root input[type=password]:not(.browser-default),
      .MuiDialog-root input[type=email]:not(.browser-default),
      .MuiDialog-root input[type=url]:not(.browser-default),
      .MuiDialog-root input[type=time]:not(.browser-default),
      .MuiDialog-root input[type=date]:not(.browser-default),
      .MuiDialog-root input[type=datetime]:not(.browser-default),
      .MuiDialog-root input[type=datetime-local]:not(.browser-default),
      .MuiDialog-root input[type=tel]:not(.browser-default),
      .MuiDialog-root input[type=number]:not(.browser-default),
      .MuiDialog-root input[type=search]:not(.browser-default) {
        border-bottom: none !important;
        border: none !important;
        background-color: transparent !important;
        box-shadow: none !important;
        height: auto !important;
        margin: 0 !important;
        padding: 4px 0 !important;
      }
      
      /* Additional override for MUI specific classes */
      .MuiInputBase-input.MuiOutlinedInput-input {
        border-bottom: none !important;
        border: none !important;
        box-shadow: none !important;
      }
      
      /* Override focus states from Materialize */
      .MuiDialog-root input:focus:not([type]):not(.browser-default),
      .MuiDialog-root input:focus[type=text]:not(.browser-default),
      .MuiDialog-root input:focus[type=password]:not(.browser-default),
      .MuiDialog-root input:focus[type=email]:not(.browser-default),
      .MuiDialog-root input:focus[type=url]:not(.browser-default),
      .MuiDialog-root input:focus[type=time]:not(.browser-default),
      .MuiDialog-root input:focus[type=date]:not(.browser-default),
      .MuiDialog-root input:focus[type=datetime]:not(.browser-default),
      .MuiDialog-root input:focus[type=datetime-local]:not(.browser-default),
      .MuiDialog-root input:focus[type=tel]:not(.browser-default),
      .MuiDialog-root input:focus[type=number]:not(.browser-default),
      .MuiDialog-root input:focus[type=search]:not(.browser-default) {
        border-bottom: none !important;
        border: none !important;
        box-shadow: none !important;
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
    setLoading(true);
    setErrorText("");

    try {
      const generatedCode = generateCode();
      const response = await API.post(`/api/exams/createExam`, {
        name,
        exam_link,
        date_time_start,
        duration,
        exam_code: generatedCode,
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
    navigator.clipboard.writeText(result);
    return result;
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <LogsTable codes={codes} codesLoading={codesLoading} codesError={codesError} fetchExamCodes={fetchExamCodes} />
      </div>

      <Dialog
        open={examDialogOpen}
        onClose={(_event, reason) => {
          if (reason === 'backdropClick') return;
          closeExamDialog();
        }}
        aria-labelledby="form-dialog-title"
        repositionOnUpdate={false}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          style: styles.dialogPaper
        }}
      >
        <DialogTitle 
          id="form-dialog-title"
          style={styles.dialogTitle}
        >
          Create New Interview
        </DialogTitle>
        
        <DialogContent style={styles.dialogContent}>
          <TextField
            autoFocus
            variant="outlined"
            id="name"
            label="Interview Name"
            type="text"
            fullWidth
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Interview Level 1"
            InputProps={{ disableUnderline: true }}
            sx={styles.textField}
          />

          <TextField
            id="examLink"
            name="examLink"
            label="Interview Link"
            variant="outlined"
            value={exam_link}
            onChange={(e) => setExamLink(e.target.value)}
            required
            fullWidth
            placeholder="https://example.com/exam"
            InputProps={{ disableUnderline: true }}
            sx={styles.textField}
          />

          <TextField
            id="studentEmail"
            name="studentEmail"
            label="Candidate Email"
            variant="outlined"
            type="email"
            value={student_email}
            onChange={(e) => setStudentEmail(e.target.value)}
            required
            fullWidth
            placeholder="candidate@example.com"
            InputProps={{ disableUnderline: true }}
            sx={styles.textField}
          />

          <Box 
            style={styles.datePickerContainer}
            onMouseEnter={() => setDatePickerHovered(true)}
            onMouseLeave={() => setDatePickerHovered(false)}
          >
            <label style={styles.datePickerLabel}>
              Interview Date & Time *
            </label>
            <DatePicker
              format="YYYY-MM-DD HH:mm:ss"
              disabledDate={disabledDate}
              disabledTime={disabledDateTime}
              showTime={{ 
                defaultOpenValue: dayjs('09:00', 'HH:mm'),
                format: 'HH:mm'
              }}
              value={date_time_start ? dayjs(date_time_start) : null}
              onChange={(date) => {
                setDateTimeStart(date ? date.toDate() : null);
              }}
              onFocus={() => setDatePickerFocused(true)}
              onBlur={() => {
                setTimeout(() => {
                  setDatePickerFocused(false);
                }, 100);
              }}
              onOpenChange={(open) => {
                if (!open) {
                  setTimeout(() => {
                    setDatePickerFocused(false);
                  }, 100);
                }
              }}
              placeholder=""
              style={{ 
                width: '100%',
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                boxShadow: 'none',
                fontSize: '14px',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
                padding: '4px 0',
                minHeight: '22px',
              }}
              popupStyle={{
                zIndex: 99999,
              }}
            />
          </Box>

          <TextField
            id="duration"
            name="duration"
            label="Duration (minutes)"
            variant="outlined"
            type="text"
            value={duration}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '').slice(0, 2);
              setDuration(value ? Number(value) : '');
            }}
            required
            fullWidth
            placeholder="60"
            inputProps={{ maxLength: 2 }}
            InputProps={{ disableUnderline: true }}
            sx={styles.textField}
          />

          {errorText && (
            <div style={styles.errorText}>
              {errorText}
            </div>
          )}
        </DialogContent>

        <DialogActions style={styles.dialogActions}>
          <Button
            onClick={closeExamDialog}
            style={styles.secondaryButton}
          >
            Cancel
          </Button>
          <Button
            onClick={createExam}
            style={styles.primaryButton}
          >
            {loading ? (
              <span style={styles.loadingContent}>
                <img
                  src="/icons/loading-circle.svg"
                  alt="Loading"
                  style={styles.loadingIcon}
                />
                Creating Interview...
              </span>
            ) : (
              'Create Interview'
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default HrDashboard;
