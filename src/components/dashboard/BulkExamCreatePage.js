import { useMemo, useState, useEffect } from "react";
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import swal from 'sweetalert';
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { DatePicker } from 'antd';
import dayjs from 'dayjs';
import * as XLSX from "xlsx";
import { Box, Typography, Stepper, Step, StepLabel, FormControlLabel, Checkbox, MenuItem, Divider, IconButton, Radio, RadioGroup, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import { EMAIL_REGEX, loadBulkExams, saveBulkExams } from "./HrDashboard.js";

export const BulkExamCreatePage = () => {
  const navigate = useNavigate();
  const auth = useSelector(state => state.auth);
  const [activeStep, setActiveStep] = useState(0);

  const [name, setName] = useState("");
  const [date_time_start, setDateTimeStart] = useState(null);
  const [duration, setDuration] = useState("");

  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [defaultMarks, setDefaultMarks] = useState(1);
  const [questionsPerStudent, setQuestionsPerStudent] = useState(10);

  const createId = () => `${Date.now().toString(16)}_${Math.random().toString(16).slice(2)}`;
  const createMcqQuestion = (overrides = {}) => {
    const optionIds = [createId(), createId(), createId(), createId()];
    return {
      id: `q_${createId()}`,
      type: "mcq",
      title: "",
      options: optionIds.map((id, idx) => ({ id, text: "", order: idx })),
      correctOptionId: optionIds[0],
      expectedAnswer: "",
      marks: Number(defaultMarks) || 1,
      ...overrides,
    };
  };

  const [questions, setQuestions] = useState(() => [createMcqQuestion()]);

  const [students, setStudents] = useState([]);
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [sendEmail, setSendEmail] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (auth?.user?.userType !== true) {
      navigate('/dashboard', { replace: true });
    }
  }, [auth?.user?.userType, navigate]);

  const steps = ["Basic Details", "Question Preparation", "Add Students", "Create Exam"];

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

  const totalQuestions = questions.length;
  const totalStudents = students.length;
  const totalMarks = useMemo(() => {
    return questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
  }, [questions]);

  const studentEmailSet = useMemo(() => {
    return new Set(students.map(s => (s.email || "").toLowerCase()));
  }, [students]);

  const addQuestion = () => {
    setQuestions(prev => [...prev, createMcqQuestion({ marks: Number(defaultMarks) || 1 })]);
  };

  const [datePickerFocused, setDatePickerFocused] = useState(false);
  const [datePickerHovered, setDatePickerHovered] = useState(false);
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
      .bulk-exam-create-page input:not([type]):not(.browser-default),
      .bulk-exam-create-page input[type=text]:not(.browser-default),
      .bulk-exam-create-page input[type=password]:not(.browser-default),
      .bulk-exam-create-page input[type=email]:not(.browser-default),
      .bulk-exam-create-page input[type=url]:not(.browser-default),
      .bulk-exam-create-page input[type=time]:not(.browser-default),
      .bulk-exam-create-page input[type=date]:not(.browser-default),
      .bulk-exam-create-page input[type=datetime]:not(.browser-default),
      .bulk-exam-create-page input[type=datetime-local]:not(.browser-default),
      .bulk-exam-create-page input[type=tel]:not(.browser-default),
      .bulk-exam-create-page input[type=number]:not(.browser-default),
      .bulk-exam-create-page input[type=search]:not(.browser-default) {
        border-bottom: none !important;
        border: none !important;
        background-color: transparent !important;
        box-shadow: none !important;
        height: auto !important;
        margin: 0 !important;
        padding: 4px 0 !important;
      }

      .bulk-exam-create-page .MuiInputBase-input.MuiOutlinedInput-input {
        border-bottom: none !important;
        border: none !important;
        box-shadow: none !important;
      }

      .bulk-exam-create-page input:focus:not([type]):not(.browser-default),
      .bulk-exam-create-page input:focus[type=text]:not(.browser-default),
      .bulk-exam-create-page input:focus[type=password]:not(.browser-default),
      .bulk-exam-create-page input:focus[type=email]:not(.browser-default),
      .bulk-exam-create-page input:focus[type=url]:not(.browser-default),
      .bulk-exam-create-page input:focus[type=time]:not(.browser-default),
      .bulk-exam-create-page input:focus[type=date]:not(.browser-default),
      .bulk-exam-create-page input:focus[type=datetime]:not(.browser-default),
      .bulk-exam-create-page input:focus[type=datetime-local]:not(.browser-default),
      .bulk-exam-create-page input:focus[type=tel]:not(.browser-default),
      .bulk-exam-create-page input:focus[type=number]:not(.browser-default),
      .bulk-exam-create-page input:focus[type=search]:not(.browser-default) {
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

  const duplicateQuestion = (questionId) => {
    setQuestions(prev => {
      const idx = prev.findIndex(q => q.id === questionId);
      if (idx === -1) return prev;
      const base = prev[idx];
      const nextId = `q_${createId()}`;

      if (base.type === "mcq") {
        const optionIdMap = new Map((base.options || []).map(o => [o.id, createId()]));
        const clonedOptions = (base.options || []).map(o => ({ ...o, id: optionIdMap.get(o.id) }));
        const correctOptionId = base.correctOptionId && optionIdMap.has(base.correctOptionId) ? optionIdMap.get(base.correctOptionId) : (clonedOptions[0]?.id || null);
        const clone = { ...base, id: nextId, options: clonedOptions, correctOptionId };
        const next = [...prev];
        next.splice(idx + 1, 0, clone);
        return next;
      }

      const clone = { ...base, id: nextId };
      const next = [...prev];
      next.splice(idx + 1, 0, clone);
      return next;
    });
  };

  const removeQuestion = (questionId) => {
    setQuestions(prev => prev.length <= 1 ? prev : prev.filter(q => q.id !== questionId));
  };

  const updateQuestionTitle = (questionId, title) => {
    setQuestions(prev => prev.map(q => (q.id === questionId ? { ...q, title } : q)));
  };

  const updateQuestionMarks = (questionId, marks) => {
    setQuestions(prev => prev.map(q => (q.id === questionId ? { ...q, marks } : q)));
  };

  const setQuestionType = (questionId, type) => {
    setQuestions(prev => prev.map(q => {
      if (q.id !== questionId) return q;
      if (q.type === type) return q;
      if (type === "short") {
        return { ...q, type: "short", options: [], correctOptionId: null };
      }
      const optionIds = [createId(), createId(), createId(), createId()];
      return {
        ...q,
        type: "mcq",
        options: optionIds.map((id, idx) => ({ id, text: "", order: idx })),
        correctOptionId: optionIds[0],
      };
    }));
  };

  const updateShortExpectedAnswer = (questionId, expectedAnswer) => {
    setQuestions(prev => prev.map(q => (q.id === questionId ? { ...q, expectedAnswer } : q)));
  };

  const updateMcqOptionText = (questionId, optionId, text) => {
    setQuestions(prev => prev.map(q => {
      if (q.id !== questionId) return q;
      if (q.type !== "mcq") return q;
      return { ...q, options: (q.options || []).map(o => (o.id === optionId ? { ...o, text } : o)) };
    }));
  };

  const addMcqOption = (questionId) => {
    setQuestions(prev => prev.map(q => {
      if (q.id !== questionId) return q;
      if (q.type !== "mcq") return q;
      const existing = q.options || [];
      if (existing.length >= 8) return q;
      const next = [...existing, { id: createId(), text: "", order: existing.length }];
      const correctOptionId = q.correctOptionId || next[0]?.id || null;
      return { ...q, options: next, correctOptionId };
    }));
  };

  const removeMcqOption = (questionId, optionId) => {
    setQuestions(prev => prev.map(q => {
      if (q.id !== questionId) return q;
      if (q.type !== "mcq") return q;
      const existing = q.options || [];
      if (existing.length <= 2) return q;
      const next = existing.filter(o => o.id !== optionId).map((o, idx) => ({ ...o, order: idx }));
      const correctOptionId = q.correctOptionId === optionId ? (next[0]?.id || null) : q.correctOptionId;
      return { ...q, options: next, correctOptionId };
    }));
  };

  const setMcqCorrectOption = (questionId, optionId) => {
    setQuestions(prev => prev.map(q => (q.id === questionId ? { ...q, correctOptionId: optionId } : q)));
  };

  const applyMarksToAll = () => {
    const marks = Number(defaultMarks) || 1;
    setQuestions(prev => prev.map(q => ({ ...q, marks })));
  };

  const addManualStudent = () => {
    const nameValue = studentName.trim();
    const emailValue = studentEmail.trim().toLowerCase();
    if (!nameValue) {
      swal("Student Name cannot be empty");
      return;
    }
    if (!EMAIL_REGEX.test(emailValue)) {
      swal("Please enter a valid student email");
      return;
    }
    if (studentEmailSet.has(emailValue)) {
      swal("This student email is already added");
      return;
    }
    setStudents(prev => [...prev, { name: nameValue, email: emailValue }]);
    setStudentName("");
    setStudentEmail("");
  };

  const removeStudent = (email) => {
    const emailValue = (email || "").toLowerCase();
    setStudents(prev => prev.filter(s => (s.email || "").toLowerCase() !== emailValue));
  };

  const normalizeKey = (k) => {
    return String(k || "").toLowerCase().replace(/[^a-z]/g, "");
  };

  const extractStudentsFromSheetRows = (rows) => {
    if (!Array.isArray(rows) || rows.length === 0) return [];
    const headers = Object.keys(rows[0] || {});
    const normalized = headers.map(h => ({ key: h, normalized: normalizeKey(h) }));

    const emailHeader = normalized.find(h => h.normalized.includes("email"))?.key;
    const nameHeader = normalized.find(h => h.normalized.includes("studentname"))?.key
      || normalized.find(h => h.normalized === "name" || h.normalized.endsWith("name"))?.key;

    if (!emailHeader) return [];

    const parsed = [];
    for (const r of rows) {
      const email = String(r[emailHeader] || "").trim().toLowerCase();
      const name = nameHeader ? String(r[nameHeader] || "").trim() : "";
      if (!email) continue;
      parsed.push({ name: name || email.split("@")[0], email });
    }
    return parsed;
  };

  const handleUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const fileName = (file.name || "").toLowerCase();
      const isCsv = fileName.endsWith(".csv");
      let workbook;
      if (isCsv) {
        const text = await file.text();
        workbook = XLSX.read(text, { type: "string" });
      } else {
        const buffer = await file.arrayBuffer();
        workbook = XLSX.read(buffer, { type: "array" });
      }

      const sheetName = workbook.SheetNames?.[0];
      const sheet = sheetName ? workbook.Sheets[sheetName] : null;
      if (!sheet) {
        swal("Failed to read the uploaded file");
        return;
      }

      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
      const parsed = extractStudentsFromSheetRows(rows)
        .map(s => ({ name: (s.name || "").trim(), email: (s.email || "").trim().toLowerCase() }))
        .filter(s => EMAIL_REGEX.test(s.email));

      if (parsed.length === 0) {
        swal("No valid students found. Expected columns: Student Name, Student Email");
        return;
      }

      setStudents(prev => {
        const existing = new Set(prev.map(s => (s.email || "").toLowerCase()));
        const merged = [...prev];
        for (const s of parsed) {
          if (!existing.has(s.email)) {
            merged.push({ name: s.name || s.email.split("@")[0], email: s.email });
            existing.add(s.email);
          }
        }
        return merged;
      });
    } finally {
      setUploading(false);
    }
  };

  const validateStep = (step) => {
    if (step === 0) {
      if (!name.trim()) return "Exam Name cannot be empty";
      if (!date_time_start) return "Please select an exam date";
      if (dayjs(date_time_start).isBefore(dayjs())) return "Please select a future exam date";
      const durationNumber = Number(duration);
      if (!durationNumber || durationNumber <= 0) return "Duration must be a positive number";
      return null;
    }

    if (step === 1) {
      if (!questions.length) return "Please add at least one question";
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!String(q.title || "").trim()) return `Question ${i + 1} cannot be empty`;
        const marksNumber = Number(q.marks);
        if (!marksNumber || marksNumber <= 0) return `Marks for question ${i + 1} must be a positive number`;

        if ((q.type || "mcq") === "mcq") {
          const options = Array.isArray(q.options) ? q.options : [];
          if (options.length < 2) return `Question ${i + 1} must have at least 2 options`;
          const trimmed = options.map(o => String(o.text || "").trim());
          const emptyCount = trimmed.filter(t => !t).length;
          if (emptyCount > 0) return `Please fill all options for question ${i + 1}`;
          const correctExists = options.some(o => o.id === q.correctOptionId);
          if (!q.correctOptionId || !correctExists) return `Please select the correct option for question ${i + 1}`;
        }
      }
      const qps = Number(questionsPerStudent);
      if (!qps || qps <= 0) return "Questions per student must be a positive number";
      if (qps > questions.length) return "Questions per student cannot exceed total questions";
      return null;
    }

    if (step === 2) {
      if (!students.length) return "Please add at least one student";
      return null;
    }

    return null;
  };

  const goNext = () => {
    const error = validateStep(activeStep);
    if (error) {
      swal(error);
      return;
    }
    setActiveStep(s => Math.min(s + 1, steps.length - 1));
  };

  const goBack = () => {
    setActiveStep(s => Math.max(s - 1, 0));
  };

  const createExam = async () => {
    for (let i = 0; i < 3; i++) {
      const error = validateStep(i);
      if (error) {
        setActiveStep(i);
        swal(error);
        return;
      }
    }

    const examId = `be_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const examDateIso = date_time_start ? dayjs(date_time_start).toISOString() : null;
    const status = "Scheduled";
    const record = {
      id: examId,
      name: name.trim(),
      exam_date: examDateIso,
      duration: Number(duration),
      status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      settings: {
        shuffle_questions: Boolean(shuffleQuestions),
        shuffle_options: Boolean(shuffleOptions),
        marks_per_question: Number(defaultMarks) || 1,
        questions_per_student: Number(questionsPerStudent),
      },
      questions: questions.map(q => {
        const sortedOptions = (Array.isArray(q.options) ? q.options : [])
          .slice()
          .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

        const options = sortedOptions
          .map(o => String(o.text || "").trim())
          .filter(Boolean);

        const correctIndex = (q.type || "mcq") === "mcq"
          ? Math.max(0, sortedOptions.findIndex(o => o.id === q.correctOptionId))
          : null;

        return {
          id: q.id,
          type: q.type || "mcq",
          question: String(q.title || "").trim(),
          options,
          correctIndex,
          expectedAnswer: (q.type || "mcq") === "short" ? String(q.expectedAnswer || "").trim() : "",
          marks: Number(q.marks) || 1,
        };
      }),
      students: students.map(s => ({
        name: String(s.name || "").trim(),
        email: String(s.email || "").trim().toLowerCase(),
      })),
      notifications: {
        send_email: Boolean(sendEmail),
      },
    };

    const existing = loadBulkExams();
    saveBulkExams([record, ...existing]);
    swal("Bulk exam created");
    navigate("/dashboard/bulk-exams");
  };

  if (auth?.user?.userType !== true) return null;

  return (
    <Box
      className="bulk-exam-create-page"
      sx={{
        backgroundColor: '#f7f9fc',
        minHeight: '100vh',
        padding: '24px',
        paddingTop: '75px',
      }}
    >
      <Box sx={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", gap: "12px", flexWrap: "wrap" }}>
          <Box>
            <Typography
              sx={{
                fontSize: '28px',
                fontWeight: '700',
                color: '#0f172a',
                margin: '0 0 6px 0',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
              }}
            >
              Create Bulk Exam
            </Typography>
            <Typography
              sx={{
                fontSize: '14px',
                color: '#475569',
                margin: 0,
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
              }}
            >
              Multi-step workflow to prepare questions and assign students
            </Typography>
          </Box>

          <Button
            variant="outlined"
            onClick={() => navigate('/dashboard/bulk-exams')}
            sx={{
              borderRadius: '10px',
              textTransform: 'none',
              fontWeight: 700,
            }}
          >
            Back to Bulk Exams
          </Button>
        </Box>

        <Box sx={{ background: "#ffffff", borderRadius: "16px", padding: "18px", border: "1px solid #e5e7eb", boxShadow: "0 1px 2px rgba(0,0,0,0.06)", marginBottom: "20px" }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        <Box
          sx={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '24px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
            marginBottom: '20px'
          }}
        >
          {activeStep === 0 && (
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: "16px" }}>
              <TextField
                autoFocus
                variant="outlined"
                label="Exam Name"
                type="text"
                fullWidth
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Aptitude Test"
                InputProps={{ disableUnderline: true }}
                sx={[styles.textField, { marginBottom: 0 }]}
              />

              <TextField
                variant="outlined"
                label="Duration (minutes)"
                type="text"
                value={duration}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 3);
                  setDuration(value);
                }}
                required
                fullWidth
                placeholder="60"
                InputProps={{ disableUnderline: true }}
                sx={[styles.textField, { marginBottom: 0 }]}
              />

              <Box 
                style={{ ...styles.datePickerContainer, marginBottom: 0 }}
                onMouseEnter={() => setDatePickerHovered(true)}
                onMouseLeave={() => setDatePickerHovered(false)}
              >
                <label style={styles.datePickerLabel}>
                  Exam Date & Time *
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
                  onChange={(date) => setDateTimeStart(date || null)}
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
                  popupStyle={{ zIndex: 99999 }}
                />
              </Box>
            </Box>
          )}

          {activeStep === 1 && (
            <Box sx={{ display: "grid", gap: "16px" }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: "14px", flexWrap: "wrap", alignItems: "center" }}>
                <Box sx={{ display: "flex", gap: "18px", flexWrap: "wrap", alignItems: "center" }}>
                  <FormControlLabel
                    control={<Checkbox checked={shuffleQuestions} onChange={(e) => setShuffleQuestions(e.target.checked)} />}
                    label="Shuffle Questions"
                  />
                  <FormControlLabel
                    control={<Checkbox checked={shuffleOptions} onChange={(e) => setShuffleOptions(e.target.checked)} />}
                    label="Shuffle Options"
                  />
                </Box>

                <Box sx={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
                  <TextField
                    size="small"
                    label="Marks per Question"
                    variant="outlined"
                    value={defaultMarks}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 3);
                      setDefaultMarks(value ? Number(value) : 1);
                    }}
                    InputProps={{ disableUnderline: true }}
                    sx={[styles.textField, { marginBottom: 0, width: { xs: "100%", sm: 200 } }]}
                  />
                  <TextField
                    size="small"
                    label="Questions Per Student"
                    variant="outlined"
                    value={questionsPerStudent}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 3);
                      setQuestionsPerStudent(value ? Number(value) : 1);
                    }}
                    InputProps={{ disableUnderline: true }}
                    sx={[styles.textField, { marginBottom: 0, width: { xs: "100%", sm: 220 } }]}
                  />
                </Box>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                  <Button
                    variant="contained"
                    startIcon={<AddOutlinedIcon />}
                    onClick={addQuestion}
                    sx={{
                      background: '#2563eb',
                      color: '#ffffff',
                      borderRadius: '10px',
                      padding: '10px 16px',
                      fontWeight: 900,
                      textTransform: 'none',
                      '&:hover': { background: '#1d4ed8' }
                    }}
                  >
                    Add Question
                  </Button>
                  <Button variant="outlined" onClick={applyMarksToAll} sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 900 }}>
                    Apply Marks to All
                  </Button>
                </Box>
                <Typography sx={{ color: "#475569", fontWeight: 900 }}>
                  Total Questions: {totalQuestions}
                </Typography>
              </Box>

              <Box sx={{ display: "grid", gap: "14px" }}>
                {questions.map((q, idx) => {
                  const optionsSorted = Array.isArray(q.options) ? q.options.slice().sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)) : [];
                  const isMcq = (q.type || "mcq") === "mcq";
                  return (
                    <Box
                      key={q.id}
                      sx={{
                        background: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
                      }}
                    >
                      <Box sx={{ display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", alignItems: "center", marginBottom: "12px" }}>
                        <Typography sx={{ fontWeight: 900, color: "#0f172a" }}>
                          Question {idx + 1}
                        </Typography>

                        <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                          <TextField
                            select
                            size="small"
                            label="Type"
                            variant="outlined"
                            value={q.type || "mcq"}
                            onChange={(e) => setQuestionType(q.id, e.target.value)}
                            InputProps={{ disableUnderline: true }}
                            sx={[styles.textField, { marginBottom: 0, minWidth: 170 }]}
                          >
                            <MenuItem value="mcq">Multiple choice</MenuItem>
                            <MenuItem value="short">Short answer</MenuItem>
                          </TextField>

                          <TextField
                            size="small"
                            label="Marks"
                            variant="outlined"
                            value={q.marks}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '').slice(0, 3);
                              updateQuestionMarks(q.id, value ? Number(value) : 1);
                            }}
                            InputProps={{ disableUnderline: true }}
                            sx={[styles.textField, { marginBottom: 0, width: 120 }]}
                          />

                          <IconButton
                            onClick={() => duplicateQuestion(q.id)}
                            sx={{ border: "1px solid #e5e7eb", borderRadius: "10px" }}
                          >
                            <ContentCopyOutlinedIcon fontSize="small" />
                          </IconButton>

                          <IconButton
                            onClick={() => removeQuestion(q.id)}
                            disabled={questions.length <= 1}
                            sx={{ border: "1px solid #e5e7eb", borderRadius: "10px" }}
                          >
                            <DeleteOutlineOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>

                      <TextField
                        size="small"
                        label="Question"
                        variant="outlined"
                        value={q.title}
                        onChange={(e) => updateQuestionTitle(q.id, e.target.value)}
                        fullWidth
                        InputProps={{ disableUnderline: true }}
                        sx={[
                          styles.textField,
                          {
                            marginBottom: 0,
                            '& .MuiInputBase-root': {
                              backgroundColor: '#f8fafc',
                              borderRadius: '12px',
                            },
                          },
                        ]}
                      />

                      {isMcq ? (
                        <Box sx={{ marginTop: "12px" }}>
                          <RadioGroup
                            value={q.correctOptionId || ""}
                            onChange={(e) => setMcqCorrectOption(q.id, e.target.value)}
                            sx={{ display: "grid", gap: "10px" }}
                          >
                            {optionsSorted.map((opt, optIdx) => (
                              <Box key={opt.id} sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <Radio value={opt.id} />
                                <TextField
                                  size="small"
                                  placeholder={`Option ${optIdx + 1}`}
                                  variant="outlined"
                                  value={opt.text}
                                  onChange={(e) => updateMcqOptionText(q.id, opt.id, e.target.value)}
                                  fullWidth
                                  InputProps={{ disableUnderline: true }}
                                  sx={[
                                    styles.textField,
                                    {
                                      marginBottom: 0,
                                      '& .MuiInputBase-root': {
                                        backgroundColor: '#ffffff',
                                        borderRadius: '12px',
                                      },
                                    },
                                  ]}
                                />
                                <IconButton
                                  onClick={() => removeMcqOption(q.id, opt.id)}
                                  disabled={optionsSorted.length <= 2}
                                  sx={{ border: "1px solid #e5e7eb", borderRadius: "10px" }}
                                >
                                  <CloseOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Box>
                            ))}
                          </RadioGroup>

                          <Box sx={{ display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", alignItems: "center", marginTop: "10px" }}>
                            <Button
                              variant="text"
                              onClick={() => addMcqOption(q.id)}
                              disabled={optionsSorted.length >= 8}
                              sx={{ textTransform: "none", fontWeight: 900 }}
                            >
                              Add option
                            </Button>
                            <Typography sx={{ color: "#64748b", fontWeight: 700, fontSize: "12px" }}>
                              Select the correct option using the radio button
                            </Typography>
                          </Box>
                        </Box>
                      ) : (
                        <Box sx={{ marginTop: "12px" }}>
                          <TextField
                            size="small"
                            label="Expected Answer (optional)"
                            variant="outlined"
                            value={q.expectedAnswer || ""}
                            onChange={(e) => updateShortExpectedAnswer(q.id, e.target.value)}
                            fullWidth
                            InputProps={{ disableUnderline: true }}
                            sx={[
                              styles.textField,
                              {
                                marginBottom: 0,
                                '& .MuiInputBase-root': {
                                  backgroundColor: '#f8fafc',
                                  borderRadius: '12px',
                                },
                              },
                            ]}
                          />
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          )}

          {activeStep === 2 && (
            <Box sx={{ display: "grid", gap: "16px" }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                <Typography sx={{ fontWeight: 900, color: "#0f172a" }}>
                  Students ({totalStudents})
                </Typography>
                <Box sx={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                  <Button variant="outlined" component="label" disabled={uploading} sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 800 }}>
                    {uploading ? "Uploading..." : "Upload CSV / Excel"}
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      hidden
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        handleUpload(file);
                      }}
                    />
                  </Button>
                </Box>
              </Box>

              <Divider />

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr auto" }, gap: "12px", alignItems: "center" }}>
                <TextField
                  label="Student Name"
                  variant="outlined"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  fullWidth
                  InputProps={{ disableUnderline: true }}
                  sx={[styles.textField, { marginBottom: 0 }]}
                />
                <TextField
                  label="Student Email"
                  variant="outlined"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  fullWidth
                  InputProps={{ disableUnderline: true }}
                  sx={[styles.textField, { marginBottom: 0 }]}
                />
                <Button
                  variant="contained"
                  onClick={addManualStudent}
                  sx={{
                    background: '#2563eb',
                    color: '#ffffff',
                    borderRadius: '10px',
                    padding: '10px 18px',
                    fontWeight: 900,
                    textTransform: 'none',
                    '&:hover': { background: '#1d4ed8' }
                  }}
                >
                  Add
                </Button>
              </Box>

              <FormControlLabel
                control={<Checkbox checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />}
                label="Send exam details to students via email after exam creation"
              />

              <TableContainer sx={{ border: "1px solid #e5e7eb", borderRadius: "12px" }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 900 }}>Student Name</TableCell>
                      <TableCell sx={{ fontWeight: 900 }}>Student Email</TableCell>
                      <TableCell sx={{ fontWeight: 900, width: 110 }}>Remove</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3}>
                          <Typography sx={{ color: "#64748b" }}>No students added yet</Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      students.map((s) => (
                        <TableRow key={s.email}>
                          <TableCell>{s.name}</TableCell>
                          <TableCell>{s.email}</TableCell>
                          <TableCell>
                            <Button
                              variant="outlined"
                              onClick={() => removeStudent(s.email)}
                              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 800 }}
                            >
                              Remove
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {activeStep === 3 && (
            <Box sx={{ display: "grid", gap: "14px" }}>
              <Typography sx={{ fontWeight: 900, color: "#0f172a", fontSize: "18px" }}>
                Review
              </Typography>
              <Box sx={{ display: "grid", gap: "6px" }}>
                <Typography sx={{ color: "#334155", fontWeight: 800 }}>Exam Name: <span style={{ fontWeight: 600 }}>{name || "-"}</span></Typography>
                <Typography sx={{ color: "#334155", fontWeight: 800 }}>Exam Date: <span style={{ fontWeight: 600 }}>{date_time_start ? dayjs(date_time_start).format("DD MMM YYYY, HH:mm") : "-"}</span></Typography>
                <Typography sx={{ color: "#334155", fontWeight: 800 }}>Duration: <span style={{ fontWeight: 600 }}>{duration || "-"} min</span></Typography>
                <Typography sx={{ color: "#334155", fontWeight: 800 }}>Students: <span style={{ fontWeight: 600 }}>{totalStudents}</span></Typography>
                <Typography sx={{ color: "#334155", fontWeight: 800 }}>Questions: <span style={{ fontWeight: 600 }}>{totalQuestions}</span></Typography>
                <Typography sx={{ color: "#334155", fontWeight: 800 }}>Total Marks: <span style={{ fontWeight: 600 }}>{totalMarks}</span></Typography>
                <Typography sx={{ color: "#334155", fontWeight: 800 }}>Questions per Student: <span style={{ fontWeight: 600 }}>{questionsPerStudent}</span></Typography>
                <Typography sx={{ color: "#334155", fontWeight: 800 }}>Shuffle Questions: <span style={{ fontWeight: 600 }}>{shuffleQuestions ? "Yes" : "No"}</span></Typography>
                <Typography sx={{ color: "#334155", fontWeight: 800 }}>Shuffle Options: <span style={{ fontWeight: 600 }}>{shuffleOptions ? "Yes" : "No"}</span></Typography>
                <Typography sx={{ color: "#334155", fontWeight: 800 }}>Email Notification: <span style={{ fontWeight: 600 }}>{sendEmail ? "Enabled" : "Disabled"}</span></Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
                <Button
                  variant="outlined"
                  onClick={goBack}
                  sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 900 }}
                >
                  Back
                </Button>
                <Button
                  variant="contained"
                  onClick={createExam}
                  sx={{
                    background: '#2563eb',
                    color: '#ffffff',
                    borderRadius: '10px',
                    padding: '10px 20px',
                    fontWeight: 900,
                    textTransform: 'none',
                    '&:hover': { background: '#1d4ed8' }
                  }}
                >
                  Create Exam
                </Button>
              </Box>
            </Box>
          )}
        </Box>

        {activeStep !== 3 && (
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: "10px" }}>
            <Button
              variant="outlined"
              onClick={goBack}
              disabled={activeStep === 0}
              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 900 }}
            >
              Back
            </Button>
            <Button
              variant="contained"
              onClick={goNext}
              sx={{
                background: '#2563eb',
                color: '#ffffff',
                borderRadius: '10px',
                padding: '10px 20px',
                fontWeight: 900,
                textTransform: 'none',
                '&:hover': { background: '#1d4ed8' }
              }}
            >
              Next
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
};
