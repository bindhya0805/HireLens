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
import { Box, Typography } from "@mui/material";
import { FiFileText } from "react-icons/fi";
import { LuCircleCheck } from "react-icons/lu";
import { LuUsers } from "react-icons/lu";
import { IoWarningOutline } from "react-icons/io5";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BULK_EXAMS_STORAGE_KEY = "hirelens_bulk_exams_v1";

const safeJsonParse = (s, fallback) => {
  try {
    return JSON.parse(s);
  } catch (_e) {
    return fallback;
  }
};

export const loadBulkExams = () => {
  const raw = localStorage.getItem(BULK_EXAMS_STORAGE_KEY);
  const parsed = safeJsonParse(raw, []);
  return Array.isArray(parsed) ? parsed : [];
};

export const saveBulkExams = (exams) => {
  localStorage.setItem(BULK_EXAMS_STORAGE_KEY, JSON.stringify(exams));
};

const HrDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = useSelector(state => state.auth);
  const prof_email = auth.user?.email || "";

  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [exam_link, setExamLink] = useState("");
  const [date_time_start, setDateTimeStart] = useState(null);
  const [duration, setDuration] = useState('');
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

  const disabledDateTime = (date) => {
    const isToday = date && date.isSame(dayjs(), 'day');

    if (!isToday) {
      return {
        disabledHours: () => [],
        disabledMinutes: () => [],
      };
    }

    return {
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
    };
  };

  const styles = {
    metricCard: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid #e5e7eb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
      transition: 'box-shadow 0.2s ease, transform 0.2s ease',
      '&:hover': {
        boxShadow: '0 4px 12px rgba(15,23,42,0.10)',
        transform: 'translateY(-1px)',
        cursor: 'pointer',
      }
    },
    metricLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    metricIcon: {
      width: '48px',
      height: '48px',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '20px',
      color: '#ffffff'
    },
    metricContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px'
    },
    metricValue: {
      fontSize: '26px',
      fontWeight: '700',
      color: '#0f172a',
      lineHeight: '1.2',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
    },
    metricLabel: {
      fontSize: '14px',
      color: '#64748b',
      fontWeight: '500',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
    },
    metricBadge: {
      fontSize: '13px',
      fontWeight: '600',
      padding: '4px 8px',
      borderRadius: '8px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
    },
    positiveChange: {
      color: '#065f46',
      backgroundColor: '#d1fae5'
    },
    neutralBadge: {
      color: '#334155',
      backgroundColor: '#f1f5f9'
    },
    percentageBadge: {
      color: '#1e40af',
      backgroundColor: '#e0e7ff'
    },
    warningBadge: {
      color: '#b91c1c',
      backgroundColor: '#fee2e2'
    },
    dialogPaper: {
      background: '#ffffff',
      backdropFilter: 'blur(12px)',
      border: '1px solid #e5e7eb',
      borderRadius: '16px',
      color: '#0f172a',
      boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
    },
    dialogTitle: {
      color: '#0f172a',
      fontWeight: 700,
      fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif',
      fontSize: '1.5rem',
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
      background: '#2563eb',
      color: '#ffffff',
      border: 'none',
      borderRadius: '10px',
      padding: '10px 20px',
      fontWeight: 700,
      textTransform: 'none',
      letterSpacing: '0.02em',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease',
      margin: '0 6px',
      boxShadow: '0 6px 14px rgba(37, 99, 235, 0.25)',
      cursor: 'pointer',
    },
    secondaryButton: {
      background: 'transparent',
      color: '#0f172a',
      border: '1px solid #d1d5db',
      borderRadius: '10px',
      padding: '10px 20px',
      fontWeight: 700,
      textTransform: 'none',
      letterSpacing: '0.02em',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
      margin: '0 6px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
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
    if (!duration || Number(duration) === 0) {
      setErrorText("Duration must be a positive number");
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
    if (!date_time_start) {
      setErrorText("Please select a date and time");
      return;
    }
    if (date_time_start.isBefore(dayjs())) {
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
        date_time_start: date_time_start ? date_time_start.toDate() : null,
        duration: Number(duration),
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

  const totalCount = codes.length;
  const activeCount = codes.filter(c => !c.expired).length;
  const attendedCount = codes.filter(c => c.expired && c.has_candidate_attended).length;
  const notAttendedCount = codes.filter(c => c.expired && !c.has_candidate_attended).length;

  const attendedPercentage = totalCount > 0 ? ((attendedCount / totalCount) * 100).toFixed(1) : 0;
  const notAttendedPercentage = totalCount > 0 ? ((notAttendedCount / totalCount) * 100).toFixed(1) : 0;
  const upcomingToday = codes.filter(c => dayjs(c.date_time_start).isSame(dayjs(), 'day') && !c.expired).length;

  return (
    <Box
      sx={{
        backgroundColor: '#f7f9fc',
        minHeight: '100vh',
        padding: '24px',
        paddingTop: '75px',
      }}
    >
      <Box
        sx={{
          maxWidth: '1200px',
          margin: '0 auto', 
        }}
      >
        <Box sx={{ marginBottom: '32px' }}>
          <Typography
            sx={{
              fontSize: '32px',
              fontWeight: '700',
              color: '#0f172a',
              margin: '0 0 8px 0',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
            }}
          >
            Exam Logs Dashboard
          </Typography>
          <Typography
            sx={{
              fontSize: '16px',
              color: '#475569',
              margin: 0,
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
            }}
          >
            Monitor and manage all your exam assessments
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            marginBottom: '32px',
          }}
        >
          <Box sx={styles.metricCard}>
            <div style={styles.metricLeft}>
              <div style={{...styles.metricIcon, backgroundColor: '#6366f1'}}>
                <FiFileText />
              </div>
              <div style={styles.metricContent}>
                <div style={styles.metricValue}>{totalCount}</div>
                <div style={styles.metricLabel}>Total Exams</div>
              </div>
            </div>
            <div style={{...styles.metricBadge, ...styles.neutralBadge}}>
              Today: {upcomingToday}
            </div>
          </Box>

          <Box sx={styles.metricCard}>
            <div style={styles.metricLeft}>
              <div style={{...styles.metricIcon, backgroundColor: '#10b981'}}>
                <LuCircleCheck />
              </div>
              <div style={styles.metricContent}>
                <div style={styles.metricValue}>{activeCount}</div>
                <div style={styles.metricLabel}>Active Exams</div>
              </div>
            </div>
            <div style={{...styles.metricBadge, ...styles.neutralBadge}}>
              {activeCount} ongoing
            </div>
          </Box>

          <Box sx={styles.metricCard}>
            <div style={styles.metricLeft}>
              <div style={{...styles.metricIcon, backgroundColor: '#3b82f6'}}>
                <LuUsers />
              </div>
              <div style={styles.metricContent}>
                <div style={styles.metricValue}>{attendedCount}</div>
                <div style={styles.metricLabel}>Attended</div>
              </div>
            </div>
            <div style={{...styles.metricBadge, ...styles.percentageBadge}}>
              {attendedPercentage}%
            </div>
          </Box>

          <Box sx={styles.metricCard}>
            <div style={styles.metricLeft}>
              <div style={{...styles.metricIcon, backgroundColor: '#f97316'}}>
                <IoWarningOutline />
              </div>
              <div style={styles.metricContent}>
                <div style={styles.metricValue}>{notAttendedCount}</div>
                <div style={styles.metricLabel}>Not Attended</div>
              </div>
            </div>
            <div style={{...styles.metricBadge, ...styles.warningBadge}}>
              {notAttendedPercentage}%
            </div>
          </Box>
        </Box>

        <LogsTable 
          codes={codes} 
          codesLoading={codesLoading} 
          codesError={codesError} 
          fetchExamCodes={fetchExamCodes}
          onCreateExam={() => setExamDialogOpen(true)}
          onCreateBulkExam={() => navigate('/dashboard/bulk-exams')}
        />
      </Box>

      {/* Keep your existing Dialog component exactly as it was */}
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
              className="custom-datepicker"
              format="YYYY-MM-DD HH:mm:ss"
              disabledDate={disabledDate}
              disabledTime={disabledDateTime}
              popupClassName="custom-datepicker-popup"
              showTime={{ 
                defaultOpenValue: dayjs('09:00', 'HH:mm'),
                format: 'HH:mm'
              }}
              value={date_time_start}
              onChange={(date) => {
                setDateTimeStart(date || null);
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
    </Box>
  );
};

export default HrDashboard;
