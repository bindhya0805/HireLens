import { useEffect, useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import swal from "sweetalert";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import {
  Box,
  ButtonBase,
  Chip,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { EMAIL_REGEX, loadBulkExams, saveBulkExams } from "./HrDashboard.js";

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const getSubmission = (examData, studentEmail) => {
  const normalizedEmail = normalizeEmail(studentEmail);
  const submissions = examData?.submissions && typeof examData.submissions === "object" ? examData.submissions : {};
  const existing = submissions?.[normalizedEmail];
  if (!existing || typeof existing !== "object") return null;
  const answers = existing?.answers && typeof existing.answers === "object" ? existing.answers : {};
  const grading = existing?.grading && typeof existing.grading === "object" ? existing.grading : {};
  const short = grading?.short && typeof grading.short === "object" ? grading.short : {};
  return {
    ...existing,
    answers,
    grading: { ...grading, short },
  };
};

const getSelectedIndexFromAnswer = (question, answerValue) => {
  if (!question || (question.type || "mcq") !== "mcq") return null;
  const options = Array.isArray(question.options) ? question.options : [];

  if (answerValue === null || answerValue === undefined) return null;
  if (typeof answerValue === "number" && Number.isFinite(answerValue)) return answerValue;

  if (typeof answerValue === "string") {
    const trimmed = answerValue.trim();
    if (trimmed === "") return null;
    const asNumber = Number(trimmed);
    if (Number.isFinite(asNumber)) return asNumber;
    const idxById = options.findIndex(o => String(o?.id) === trimmed);
    if (idxById >= 0) return idxById;
    return null;
  }

  if (typeof answerValue === "object") {
    const candidate =
      answerValue.selectedIndex ??
      answerValue.correctIndex ??
      answerValue.selected_option_index ??
      answerValue.index ??
      null;
    if (candidate !== null && candidate !== undefined) {
      const asNumber = Number(candidate);
      return Number.isFinite(asNumber) ? asNumber : null;
    }

    const optionId =
      answerValue.optionId ??
      answerValue.selectedOptionId ??
      answerValue.selected_option_id ??
      answerValue.answer ??
      null;
    if (optionId !== null && optionId !== undefined) {
      const idxById = options.findIndex(o => String(o?.id) === String(optionId));
      if (idxById >= 0) return idxById;
    }
  }

  return null;
};

const getShortTextFromAnswer = (answerValue) => {
  if (answerValue === null || answerValue === undefined) return "";
  if (typeof answerValue === "string") return answerValue;
  if (typeof answerValue === "number" && Number.isFinite(answerValue)) return String(answerValue);
  if (typeof answerValue === "object") {
    const candidate =
      answerValue.text ??
      answerValue.answer ??
      answerValue.value ??
      answerValue.response ??
      "";
    return typeof candidate === "string" ? candidate : String(candidate ?? "");
  }
  return String(answerValue);
};

const calculateTotalsForStudent = (examData, studentEmail) => {
  const normalizedEmail = normalizeEmail(studentEmail);
  const submission = getSubmission(examData, normalizedEmail);
  const questions = Array.isArray(examData?.questions) ? examData.questions : [];
  const rows = questions.map(q => {
    const type = q?.type || "mcq";
    const maxMarks = Number(q?.marks) || 0;
    const answerValue = submission?.answers?.[q?.id];

    if (type === "mcq") {
      const selectedIndex = getSelectedIndexFromAnswer(q, answerValue);
      const correctIndex = Number(q?.correctIndex);
      const isCorrect = selectedIndex !== null && Number.isFinite(correctIndex) && selectedIndex === correctIndex;
      return { questionId: q?.id, type, maxMarks, awarded: isCorrect ? maxMarks : 0, complete: selectedIndex !== null };
    }

    const manual = submission?.grading?.short?.[q?.id];
    const manualNumber = manual === null || manual === undefined || manual === "" ? null : Number(manual);
    const hasManual = Number.isFinite(manualNumber);
    return { questionId: q?.id, type, maxMarks, awarded: hasManual ? manualNumber : 0, complete: hasManual };
  });

  const totalAwarded = rows.reduce((sum, r) => sum + (Number(r.awarded) || 0), 0);
  const maxTotal = questions.reduce((sum, q) => sum + (Number(q?.marks) || 0), 0);
  const allShortComplete = rows.filter(r => r.type !== "mcq").every(r => r.complete);
  const hasAnyAnswers = !!submission && Object.keys(submission.answers || {}).length > 0;

  return { totalAwarded, maxTotal, allShortComplete, hasAnyAnswers, rows };
};

export const BulkExamDetailsPage = () => {
  const navigate = useNavigate();
  const auth = useSelector(state => state.auth);
  const { examId } = useParams();

  const [exam, setExam] = useState(null);
  const [examDate, setExamDate] = useState(null);
  const [duration, setDuration] = useState("");
  const [students, setStudents] = useState([]);
  const [datePickerFocused, setDatePickerFocused] = useState(false);
  const [datePickerHovered, setDatePickerHovered] = useState(false);
  const [evaluationStudentEmail, setEvaluationStudentEmail] = useState("");
  const [evaluationPreview, setEvaluationPreview] = useState(false);

  const styles = {
    textField: {
      marginBottom: "20px",
      "& .MuiInputLabel-root": {
        color: "#64748b",
        fontWeight: 500,
        fontSize: "14px",
        transform: "translate(12px, -9px) scale(0.75)",
        transformOrigin: "top left",
        background: "rgba(255, 255, 255, 0.96)",
        padding: "0 4px",
        zIndex: 1,
      },
      "& .MuiInputLabel-root.Mui-focused": {
        color: "#06b6d4",
      },
      "& .MuiInputBase-root": {
        backgroundColor: "#fafafa",
        border: "1px solid #d9d9d9",
        borderRadius: "6px",
        padding: "4px 11px",
        fontSize: "14px",
        lineHeight: "1.5714285714285714",
        position: "relative",
        display: "inline-flex",
        width: "100%",
        minHeight: "32px",
        color: "rgba(0, 0, 0, 0.88)",
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
        transition: "all 0.2s",
        "&:hover": {
          borderColor: "#4096ff",
          backgroundColor: "#fafafa",
        },
        "&.Mui-focused": {
          borderColor: "#06b6d4",
          outline: "0",
          boxShadow: "0 0 0 2px rgba(6, 182, 212, 0.1)",
          backgroundColor: "#fff",
        },
      },
      "& .MuiInputBase-input": {
        padding: "4px 0",
        height: "auto",
        minHeight: "22px",
        lineHeight: "1.5714285714285714",
        "&::placeholder": {
          color: "#bfbfbf",
          opacity: 1,
        },
      },
      "& .MuiOutlinedInput-root": {
        "& fieldset": {
          border: "none",
        },
        "&:hover fieldset": {
          border: "none",
        },
        "&.Mui-focused fieldset": {
          border: "none",
        },
      },
      "& .MuiInput-root": {
        "&:before, &:after, &:hover:not(.Mui-disabled):before": {
          borderBottom: "0 !important",
          content: "none",
        },
      },
      "& .MuiInput-underline": {
        "&:before, &:after, &:hover:not(.Mui-disabled):before": {
          borderBottom: "0 !important",
          content: "none",
        },
      },
      "& .MuiFilledInput-root": {
        "&:before, &:after, &:hover:not(.Mui-disabled):before": {
          borderBottom: "0 !important",
          content: "none",
        },
      },
      "& .MuiFilledInput-underline": {
        "&:before, &:after, &:hover:not(.Mui-disabled):before": {
          borderBottom: "0 !important",
          content: "none",
        },
      },
    },
    datePickerContainer: {
      marginBottom: "20px",
      position: "relative",
      backgroundColor: datePickerFocused ? "#fff" : "#fafafa",
      border: `1px solid ${datePickerFocused ? "#06b6d4" : (datePickerHovered ? "#4096ff" : "#d9d9d9")}`,
      borderImage: "none",
      borderRadius: "6px",
      padding: "4px 11px",
      fontSize: "14px",
      lineHeight: "1.5714285714285714",
      display: "flex",
      alignItems: "center",
      width: "100%",
      minHeight: "32px",
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
      transition: "all 0.2s",
    },
    datePickerLabel: {
      position: "absolute",
      top: "-9px",
      left: "12px",
      fontSize: "14px",
      fontWeight: 500,
      transform: "scale(0.75)",
      transformOrigin: "top left",
      background: "rgba(255, 255, 255, 0.96)",
      padding: "0 4px",
      zIndex: 1,
      color: datePickerFocused ? "#06b6d4" : "#64748b",
      transition: "color 0.2s",
    },
  };

  useEffect(() => {
    if (auth?.user?.userType !== true) {
      navigate("/dashboard", { replace: true });
      return;
    }

    const exams = loadBulkExams();
    const found = exams.find(e => e.id === examId);
    if (!found) {
      navigate("/dashboard/bulk-exams", { replace: true });
      return;
    }

    setExam(found);
    setExamDate(found.exam_date ? dayjs(found.exam_date) : null);
    setDuration(String(found.duration ?? ""));
    const nextStudents = Array.isArray(found.students)
      ? found.students.map((s, index) => {
        const email = (typeof s === "string" ? s : s?.email) || "";
        const normalizedEmail = String(email).trim().toLowerCase();
        const name = (typeof s === "string" ? "" : s?.name) || (normalizedEmail ? normalizedEmail.split("@")[0] : "");
        const perStudentDuration = (typeof s === "string" ? null : s?.duration) ?? null;
        const marks = (typeof s === "string" ? null : (s?.marks ?? s?.score)) ?? null;
        return {
          rowId: `${index}_${normalizedEmail || "student"}`,
          name: String(name || ""),
          email: String(normalizedEmail || ""),
          duration: perStudentDuration === null || perStudentDuration === undefined ? "" : String(perStudentDuration),
          marks: marks === null || marks === undefined ? "" : String(marks),
        };
      })
      : [];
    setStudents(nextStudents);
  }, [auth?.user?.userType, examId, navigate]);

  useEffect(() => {
    if (!exam) return;
    const submissions = exam?.submissions && typeof exam.submissions === "object" ? exam.submissions : {};
    const studentEmails = Array.isArray(exam.students)
      ? exam.students.map(s => String(s?.email || "").trim().toLowerCase()).filter(Boolean)
      : [];
    const preferred = Object.keys(submissions || {}).find(e => studentEmails.includes(e));
    const fallback = studentEmails[0] || "";
    setEvaluationStudentEmail(prev => prev || preferred || fallback);
  }, [exam]);

  useEffect(() => {
    if (!exam || !examDate) return;
    const examEnd = dayjs(examDate).add(Number(duration) || 0, "minute");
    const isPastEnd = examEnd.isBefore(dayjs());
    if (!isPastEnd && !evaluationPreview) return;
    const submissions = exam?.submissions && typeof exam.submissions === "object" ? exam.submissions : {};
    if (!submissions || Object.keys(submissions).length === 0) return;

    setStudents(prev =>
      prev.map(s => {
        const email = String(s.email || "").trim().toLowerCase();
        if (!email || !submissions[email]) return s;
        const totals = calculateTotalsForStudent(exam, email);
        const nextMarks = String(totals.totalAwarded);
        if (String(s.marks ?? "") === nextMarks) return s;
        return { ...s, marks: nextMarks };
      }),
    );
  }, [exam, examDate, duration, evaluationPreview]);

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .bulk-exam-details-page input:not([type]):not(.browser-default),
      .bulk-exam-details-page input[type=text]:not(.browser-default),
      .bulk-exam-details-page input[type=password]:not(.browser-default),
      .bulk-exam-details-page input[type=email]:not(.browser-default),
      .bulk-exam-details-page input[type=url]:not(.browser-default),
      .bulk-exam-details-page input[type=time]:not(.browser-default),
      .bulk-exam-details-page input[type=date]:not(.browser-default),
      .bulk-exam-details-page input[type=datetime]:not(.browser-default),
      .bulk-exam-details-page input[type=datetime-local]:not(.browser-default),
      .bulk-exam-details-page input[type=tel]:not(.browser-default),
      .bulk-exam-details-page input[type=number]:not(.browser-default),
      .bulk-exam-details-page input[type=search]:not(.browser-default) {
        border-bottom: none !important;
        border: none !important;
        background-color: transparent !important;
        box-shadow: none !important;
        height: auto !important;
        margin: 0 !important;
        padding: 4px 0 !important;
      }

      .bulk-exam-details-page .MuiInputBase-input.MuiOutlinedInput-input {
        border-bottom: none !important;
        border: none !important;
        box-shadow: none !important;
      }

      .bulk-exam-details-page input:focus:not([type]):not(.browser-default),
      .bulk-exam-details-page input:focus[type=text]:not(.browser-default),
      .bulk-exam-details-page input:focus[type=password]:not(.browser-default),
      .bulk-exam-details-page input:focus[type=email]:not(.browser-default),
      .bulk-exam-details-page input:focus[type=url]:not(.browser-default),
      .bulk-exam-details-page input:focus[type=time]:not(.browser-default),
      .bulk-exam-details-page input:focus[type=date]:not(.browser-default),
      .bulk-exam-details-page input:focus[type=datetime]:not(.browser-default),
      .bulk-exam-details-page input:focus[type=datetime-local]:not(.browser-default),
      .bulk-exam-details-page input:focus[type=tel]:not(.browser-default),
      .bulk-exam-details-page input:focus[type=number]:not(.browser-default),
      .bulk-exam-details-page input:focus[type=search]:not(.browser-default) {
        border-bottom: none !important;
        border: none !important;
        box-shadow: none !important;
      }
    `;
    document.head.appendChild(style);
    return () => {
      if (document.head.contains(style)) document.head.removeChild(style);
    };
  }, []);

  const updateStudent = (rowId, patch) => {
    setStudents(prev => prev.map(s => (s.rowId === rowId ? { ...s, ...patch } : s)));
  };

  const addStudent = () => {
    setStudents(prev => [
      ...prev,
      { rowId: `${Date.now()}_${Math.random()}`, name: "", email: "", duration: "", marks: "" },
    ]);
  };

  const removeStudent = (rowId) => {
    setStudents(prev => prev.filter(s => s.rowId !== rowId));
  };

  const ensureSubmissionExists = (studentEmail) => {
    const normalizedEmail = String(studentEmail || "").trim().toLowerCase();
    if (!normalizedEmail) return;

    setExam(prev => {
      if (!prev) return prev;
      const submissions = prev?.submissions && typeof prev.submissions === "object" ? prev.submissions : {};
      if (submissions[normalizedEmail]) return prev;
      return {
        ...prev,
        submissions: {
          ...submissions,
          [normalizedEmail]: {
            answers: {},
            submitted_at: null,
            grading: { short: {}, reviewed_at: null, reviewer_email: auth?.user?.email || "" },
          },
        },
      };
    });
  };

  const loadDemoSubmissionForStudent = async (studentEmail) => {
    const normalizedEmail = String(studentEmail || "").trim().toLowerCase();
    if (!normalizedEmail) {
      swal("Please select a student");
      return;
    }

    const proceed = await swal({
      title: "Load Demo Answers?",
      text: "This will create demo answers for the selected student (stored locally).",
      icon: "info",
      buttons: ["Cancel", "Load"],
    });
    if (!proceed) return;

    setExam(prev => {
      if (!prev) return prev;
      const questions = Array.isArray(prev.questions) ? prev.questions : [];
      const submissions = prev?.submissions && typeof prev.submissions === "object" ? prev.submissions : {};
      const existing = submissions?.[normalizedEmail] && typeof submissions[normalizedEmail] === "object" ? submissions[normalizedEmail] : {};
      const prevAnswers = existing?.answers && typeof existing.answers === "object" ? existing.answers : {};
      const prevGrading = existing?.grading && typeof existing.grading === "object" ? existing.grading : {};
      const prevShort = prevGrading?.short && typeof prevGrading.short === "object" ? prevGrading.short : {};

      const answers = { ...prevAnswers };
      const short = { ...prevShort };

      let shortCount = 0;
      for (let i = 0; i < questions.length; i += 1) {
        const q = questions[i];
        const qid = q?.id;
        if (!qid) continue;

        const type = q?.type || "mcq";
        if (type === "mcq") {
          const correctIndex = Number(q?.correctIndex);
          const options = Array.isArray(q?.options) ? q.options : [];
          if (!options.length) continue;
          if (Number.isFinite(correctIndex)) {
            const wrongIndex = correctIndex === 0 ? 1 : 0;
            answers[qid] = i % 3 === 0 ? wrongIndex : correctIndex;
          } else {
            answers[qid] = 0;
          }
          continue;
        }

        const expected = String(q?.expectedAnswer || "").trim();
        answers[qid] = expected ? `Demo answer: ${expected}` : "Demo answer: (sample response)";

        shortCount += 1;
        const max = Number(q?.marks) || 0;
        if (shortCount % 2 === 0 && max > 0) {
          short[qid] = Number((max / 2).toFixed(2));
        }
      }

      const nextExam = {
        ...prev,
        submissions: {
          ...submissions,
          [normalizedEmail]: {
            ...existing,
            answers,
            submitted_at: existing?.submitted_at || new Date().toISOString(),
            grading: {
              ...prevGrading,
              short,
              reviewed_at: new Date().toISOString(),
              reviewer_email: auth?.user?.email || prevGrading?.reviewer_email || "",
            },
          },
        },
      };
      try {
        const exams = loadBulkExams();
        const next = exams.map(e => (e.id === prev.id ? nextExam : e));
        saveBulkExams(next);
      } catch (_e) {}
      return nextExam;
    });
  };

  const clearSubmissionForStudent = async (studentEmail) => {
    const normalizedEmail = String(studentEmail || "").trim().toLowerCase();
    if (!normalizedEmail) return;
    const proceed = await swal({
      title: "Clear Submission?",
      text: "This will remove the saved answers for this student (local only).",
      icon: "warning",
      buttons: ["Cancel", "Clear"],
      dangerMode: true,
    });
    if (!proceed) return;

    setExam(prev => {
      if (!prev) return prev;
      const submissions = prev?.submissions && typeof prev.submissions === "object" ? prev.submissions : {};
      if (!submissions[normalizedEmail]) return prev;
      const nextSubmissions = { ...submissions };
      delete nextSubmissions[normalizedEmail];
      const nextExam = { ...prev, submissions: nextSubmissions };
      try {
        const exams = loadBulkExams();
        const next = exams.map(e => (e.id === prev.id ? nextExam : e));
        saveBulkExams(next);
      } catch (_e) {}
      return nextExam;
    });
  };

  const updateMcqAnswer = (studentEmail, questionId, selectedIndex) => {
    const normalizedEmail = String(studentEmail || "").trim().toLowerCase();
    if (!normalizedEmail || !questionId) return;
    ensureSubmissionExists(normalizedEmail);

    setExam(prev => {
      if (!prev) return prev;
      const submissions = prev?.submissions && typeof prev.submissions === "object" ? prev.submissions : {};
      const existing = submissions?.[normalizedEmail] && typeof submissions[normalizedEmail] === "object" ? submissions[normalizedEmail] : {};
      const answers = existing?.answers && typeof existing.answers === "object" ? existing.answers : {};
      const selectedRaw = String(selectedIndex ?? "");
      const nextAnswers = { ...answers };
      if (selectedRaw.trim() === "") {
        delete nextAnswers[questionId];
      } else {
        const parsedIndex = Number(selectedRaw);
        if (Number.isFinite(parsedIndex)) nextAnswers[questionId] = parsedIndex;
      }
      return {
        ...prev,
        submissions: {
          ...submissions,
          [normalizedEmail]: {
            ...existing,
            answers: nextAnswers,
            submitted_at: existing?.submitted_at || new Date().toISOString(),
          },
        },
      };
    });
  };

  const updateShortAnswer = (studentEmail, questionId, text) => {
    const normalizedEmail = String(studentEmail || "").trim().toLowerCase();
    if (!normalizedEmail || !questionId) return;
    ensureSubmissionExists(normalizedEmail);

    setExam(prev => {
      if (!prev) return prev;
      const submissions = prev?.submissions && typeof prev.submissions === "object" ? prev.submissions : {};
      const existing = submissions?.[normalizedEmail] && typeof submissions[normalizedEmail] === "object" ? submissions[normalizedEmail] : {};
      const answers = existing?.answers && typeof existing.answers === "object" ? existing.answers : {};
      return {
        ...prev,
        submissions: {
          ...submissions,
          [normalizedEmail]: {
            ...existing,
            answers: { ...answers, [questionId]: String(text ?? "") },
            submitted_at: existing?.submitted_at || new Date().toISOString(),
          },
        },
      };
    });
  };

  const updateShortMarks = (studentEmail, questionId, value, maxMarks) => {
    const normalizedEmail = String(studentEmail || "").trim().toLowerCase();
    if (!normalizedEmail || !questionId) return;
    ensureSubmissionExists(normalizedEmail);
    const raw = String(value ?? "").trim();
    const parsed = raw === "" ? null : Number(raw);
    if (raw !== "" && (!Number.isFinite(parsed) || parsed < 0 || (Number.isFinite(maxMarks) && parsed > maxMarks))) return;

    setExam(prev => {
      if (!prev) return prev;
      const submissions = prev?.submissions && typeof prev.submissions === "object" ? prev.submissions : {};
      const existing = submissions?.[normalizedEmail] && typeof submissions[normalizedEmail] === "object" ? submissions[normalizedEmail] : {};
      const grading = existing?.grading && typeof existing.grading === "object" ? existing.grading : {};
      const short = grading?.short && typeof grading.short === "object" ? grading.short : {};
      const nextShort = { ...short, [questionId]: raw === "" ? "" : parsed };
      const nextGrading = {
        ...grading,
        short: nextShort,
        reviewed_at: new Date().toISOString(),
        reviewer_email: auth?.user?.email || grading?.reviewer_email || "",
      };
      return {
        ...prev,
        submissions: {
          ...submissions,
          [normalizedEmail]: {
            ...existing,
            grading: nextGrading,
          },
        },
      };
    });
  };

  const save = async () => {
    if (!exam) return;
    if (!examDate) {
      swal("Please select a date and time");
      return;
    }
    const durationNumber = Number(duration);
    if (!durationNumber || durationNumber <= 0) {
      swal("Duration must be a positive number");
      return;
    }

    if (!Array.isArray(students) || students.length === 0) {
      swal("Please add at least one student");
      return;
    }

    const totalMarks = Array.isArray(exam.questions)
      ? exam.questions.reduce((sum, q) => sum + (Number(q?.marks) || 0), 0)
      : 0;

    const parsedStudents = [];
    const seen = new Set();
    const invalid = [];
    const invalidDuration = [];
    const invalidMarks = [];
    for (const s of students) {
      const email = String(s.email || "").trim().toLowerCase();
      if (!email) {
        invalid.push("(empty email)");
        continue;
      }
      if (!EMAIL_REGEX.test(email)) {
        invalid.push(email);
        continue;
      }
      if (seen.has(email)) {
        invalid.push(`${email} (duplicate)`);
        continue;
      }

      const durationRaw = String(s.duration ?? "").trim();
      const studentDurationNumber = durationRaw === "" ? durationNumber : Number(durationRaw);
      if (!studentDurationNumber || studentDurationNumber <= 0) {
        invalidDuration.push(email);
        continue;
      }

      const marksRaw = String(s.marks ?? "").trim();
      const marksNumber = marksRaw === "" ? null : Number(marksRaw);
      if (marksRaw !== "" && (!Number.isFinite(marksNumber) || marksNumber < 0)) {
        invalidMarks.push(email);
        continue;
      }
      if (marksNumber !== null && totalMarks > 0 && marksNumber > totalMarks) {
        invalidMarks.push(email);
        continue;
      }

      const name = String(s.name || "").trim() || email.split("@")[0];
      parsedStudents.push({
        name,
        email,
        duration: studentDurationNumber,
        ...(marksNumber === null ? {} : { marks: marksNumber }),
      });
      seen.add(email);
    }

    if (invalid.length) {
      swal(`Invalid emails: ${invalid.slice(0, 8).join(", ")}${invalid.length > 8 ? "..." : ""}`);
      return;
    }
    if (invalidDuration.length) {
      swal(`Invalid durations for: ${invalidDuration.slice(0, 8).join(", ")}${invalidDuration.length > 8 ? "..." : ""}`);
      return;
    }
    if (invalidMarks.length) {
      swal(`Invalid marks for: ${invalidMarks.slice(0, 8).join(", ")}${invalidMarks.length > 8 ? "..." : ""}`);
      return;
    }
    if (parsedStudents.length === 0) {
      swal("Please add at least one valid student");
      return;
    }

    const examEnd = dayjs(examDate).add(durationNumber, "minute");
    const evaluationAvailable = examDate && examEnd.isBefore(dayjs());
    const allMarked = parsedStudents.length > 0 && parsedStudents.every(s => Number.isFinite(s.marks));

    const updated = {
      ...exam,
      exam_date: examDate.toISOString(),
      duration: durationNumber,
      students: parsedStudents,
      students_count: parsedStudents.length,
      updated_at: new Date().toISOString(),
      status: evaluationAvailable ? (allMarked ? "Evaluated" : (exam.status || "Completed")) : (exam.status || "Scheduled"),
    };

    const exams = loadBulkExams();
    const next = exams.map(e => (e.id === exam.id ? updated : e));
    saveBulkExams(next);
    setExam(updated);
    swal("Saved");
  };

  if (auth?.user?.userType !== true) return null;
  if (!exam) return null;

  const totalMarks = Array.isArray(exam.questions)
    ? exam.questions.reduce((sum, q) => sum + (Number(q?.marks) || 0), 0)
    : 0;
  const examEnd = examDate ? dayjs(examDate).add(Number(duration) || 0, "minute") : null;
  const evaluationAvailable = examDate && examEnd && examEnd.isBefore(dayjs());
  const effectiveEvaluationAvailable = evaluationAvailable || evaluationPreview;
  const evaluationTotals = effectiveEvaluationAvailable && evaluationStudentEmail
    ? calculateTotalsForStudent(exam, evaluationStudentEmail)
    : { totalAwarded: 0, maxTotal: totalMarks, allShortComplete: false, hasAnyAnswers: false, rows: [] };

  const passPercentage = 50;
  const hasShortQuestions = Array.isArray(exam.questions)
    ? exam.questions.some(q => String(q?.type || "mcq") === "short")
    : false;

  const resultsRows = students
    .map(s => {
      const email = normalizeEmail(s.email);
      const totals = effectiveEvaluationAvailable && email ? calculateTotalsForStudent(exam, email) : null;
      const score = totals ? Number(totals.totalAwarded) || 0 : 0;
      const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;
      const status = percentage >= passPercentage ? "Pass" : "Fail";
      const submission = email ? getSubmission(exam, email) : null;
      const shortComplete = !hasShortQuestions || !submission || !!totals?.allShortComplete;
      return {
        name: String(s.name || "").trim(),
        email,
        score,
        totalMarks,
        percentage,
        status,
        shortComplete,
      };
    })
    .filter(r => r.email);

  const evaluationCompleted = effectiveEvaluationAvailable && resultsRows.every(r => r.shortComplete);

  const exportResults = () => {
    if (!evaluationCompleted) {
      swal("Complete short answer grading before exporting results");
      return;
    }
    const rows = resultsRows.map(r => ({
      "Student Name": r.name || r.email.split("@")[0],
      "Student Email": r.email,
      "Score": r.score,
      "Total Marks": r.totalMarks,
      "Percentage": Number(r.percentage.toFixed(2)),
      "Status (Pass/Fail)": r.status,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Results");
    const safeName = String(exam?.name || "bulk_exam").trim().replace(/[^\w\- ]+/g, "").replace(/\s+/g, "_");
    XLSX.writeFile(wb, `${safeName}_results.xlsx`);
  };

  const sendResultEmail = (row) => {
    if (!row?.email) return;
    if (hasShortQuestions && !row.shortComplete) {
      swal("Please finish grading this student's short answers first");
      return;
    }
    const examName = String(exam?.name || "Exam").trim();
    const subject = `Result: ${examName}`;
    const body = [
      `Hello ${row.name || row.email},`,
      "",
      `Your result for "${examName}":`,
      `Score: ${row.score} / ${row.totalMarks}`,
      `Percentage: ${Number(row.percentage.toFixed(2))}%`,
      `Status: ${row.status}`,
      "",
      "Regards,",
      String(auth?.user?.name || "").trim() || "HireLens",
    ].join("\n");

    const href = `mailto:${row.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    try {
      window.location.href = href;
    } catch (_e) {
      swal("Unable to open mail client on this device");
    }
  };

  return (
    <Box
      className="bulk-exam-details-page"
      sx={{
        backgroundColor: "#f7f9fc",
        minHeight: "100vh",
        padding: "24px",
        paddingTop: "75px",
      }}
    >
      <Box sx={{ maxWidth: "1200px", margin: "0 auto" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "24px" }}>
          <Box>
            <Typography sx={{ fontSize: "26px", fontWeight: 900, color: "#0f172a" }}>
              {exam.name || "Bulk Exam"}
            </Typography>
            <Typography sx={{ fontSize: "14px", color: "#475569" }}>
              Edit timing, duration, and student emails
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <Button variant="outlined" onClick={() => navigate("/dashboard/bulk-exams")} sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 800 }}>
              Back
            </Button>
            <Button
              variant="contained"
              onClick={save}
              sx={{
                background: "#2563eb",
                color: "#ffffff",
                borderRadius: "10px",
                padding: "10px 18px",
                fontWeight: 900,
                textTransform: "none",
                "&:hover": { background: "#1d4ed8" },
              }}
            >
              Save
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "24px",
            border: "1px solid #e5e7eb",
            boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
          }}
        >
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: "16px" }}>
            <Box sx={{ gridColumn: { xs: "1 / -1", md: "1 / -1" } }}>
              <Box
                style={styles.datePickerContainer}
                onMouseEnter={() => setDatePickerHovered(true)}
                onMouseLeave={() => setDatePickerHovered(false)}
              >
                <label
                  style={styles.datePickerLabel}
                >
                  Exam Date & Time *
                </label>
                <DatePicker
                  className="custom-datepicker"
                  format="YYYY-MM-DD HH:mm:ss"
                  value={examDate}
                  onChange={(date) => setExamDate(date || null)}
                  showTime={{
                    defaultOpenValue: dayjs("09:00", "HH:mm"),
                    format: "HH:mm",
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
                  style={{
                    width: "100%",
                    border: "none",
                    outline: "none",
                    backgroundColor: "transparent",
                    boxShadow: "none",
                    fontSize: "14px",
                    padding: "4px 0",
                    minHeight: "22px",
                  }}
                  popupStyle={{ zIndex: 99999 }}
                />
              </Box>
            </Box>

            <TextField
              label="Exam Duration (minutes) *"
              variant="outlined"
              value={duration}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "").slice(0, 3);
                setDuration(value);
              }}
              fullWidth
              InputProps={{ disableUnderline: true }}
              sx={[styles.textField, { marginBottom: 0 }]}
            />

            <Box sx={{ gridColumn: { xs: "1 / -1", md: "1 / -1" } }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
                <Typography sx={{ fontWeight: 900, color: "#0f172a" }}>
                  Students
                </Typography>
                <Button
                  variant="outlined"
                  onClick={addStudent}
                  sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 800 }}
                >
                  Add Student
                </Button>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", alignItems: "center", marginBottom: "12px" }}>
                <Box sx={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <Typography sx={{ color: "#334155", fontWeight: 800, fontSize: "13px" }}>
                    Evaluation:
                  </Typography>
                  <Button
                    size="small"
                    variant="contained"
                    disableElevation
                    sx={{
                      borderRadius: "999px",
                      textTransform: "none",
                      fontWeight: 900,
                      background: "#2563eb",
                      "&:hover": { background: "#1d4ed8" },
                    }}
                  >
                    Manual
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => swal("AI Evaluation is a future feature")}
                    sx={{
                      borderRadius: "999px",
                      textTransform: "none",
                      fontWeight: 900,
                      opacity: 0.7,
                    }}
                  >
                    AI (Coming soon)
                  </Button>
                </Box>

                {totalMarks > 0 && (
                  <Typography sx={{ color: "#64748b", fontWeight: 800, fontSize: "13px" }}>
                    Total Marks: {totalMarks}
                  </Typography>
                )}
              </Box>

              {!evaluationAvailable && (
                <Typography sx={{ color: "#64748b", fontSize: "12px", marginBottom: "10px", fontWeight: 700 }}>
                  Evaluation will be available after the exam end time.
                </Typography>
              )}

              <TableContainer sx={{ border: "1px solid #e5e7eb", borderRadius: "12px" }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 900 }}>Name</TableCell>
                      <TableCell sx={{ fontWeight: 900 }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 900, width: 200 }}>Duration (mins)</TableCell>
                      <TableCell sx={{ fontWeight: 900, width: 180 }}>Marks</TableCell>
                      <TableCell sx={{ fontWeight: 900, textAlign: "right", width: 120 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.map((s) => (
                      <TableRow key={s.rowId} hover>
                        <TableCell>
                          <TextField
                            size="small"
                            variant="outlined"
                            value={s.name}
                            onChange={(e) => updateStudent(s.rowId, { name: e.target.value })}
                            fullWidth
                            InputProps={{ disableUnderline: true }}
                            sx={[styles.textField, { marginBottom: 0 }]}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            size="small"
                            variant="outlined"
                            value={s.email}
                            onChange={(e) => updateStudent(s.rowId, { email: e.target.value })}
                            fullWidth
                            InputProps={{ disableUnderline: true }}
                            sx={[styles.textField, { marginBottom: 0 }]}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            size="small"
                            variant="outlined"
                            value={s.duration}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, "").slice(0, 3);
                              updateStudent(s.rowId, { duration: value });
                            }}
                            fullWidth
                            InputProps={{ disableUnderline: true }}
                            placeholder={String(Number(duration) || "")}
                            sx={[styles.textField, { marginBottom: 0 }]}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            size="small"
                            variant="outlined"
                            value={s.marks}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^\d.]/g, "").slice(0, 6);
                              updateStudent(s.rowId, { marks: value });
                            }}
                            fullWidth
                            InputProps={{ disableUnderline: true }}
                            disabled={!evaluationAvailable || !!getSubmission(exam, s.email)}
                            placeholder={totalMarks ? `0 - ${totalMarks}` : "0"}
                            sx={[styles.textField, { marginBottom: 0 }]}
                          />
                        </TableCell>
                        <TableCell sx={{ textAlign: "right" }}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => removeStudent(s.rowId)}
                            sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 800, borderColor: "#ef4444", color: "#ef4444" }}
                          >
                            Remove
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {students.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5}>
                          <Typography sx={{ color: "#64748b", fontWeight: 700 }}>
                            No students added yet.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              <Typography sx={{ color: "#64748b", fontSize: "12px", marginTop: "8px", fontWeight: 700 }}>
                Leave duration empty to use the default exam duration. Marks can be entered after exam completion.
              </Typography>
            </Box>

            <Box sx={{ gridColumn: { xs: "1 / -1", md: "1 / -1" }, marginTop: "22px" }}>
              <Divider sx={{ marginBottom: "16px" }} />
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "12px" }}>
                <Box>
                  <Typography sx={{ fontWeight: 900, color: "#0f172a" }}>
                    Submissions & Evaluation
                  </Typography>
                  <Typography sx={{ color: "#64748b", fontSize: "13px", fontWeight: 700 }}>
                    MCQ is auto-scored. Short answers require manual scoring.
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                  {effectiveEvaluationAvailable ? (
                    <>
                      <Chip
                        label={`Total: ${evaluationTotals.totalAwarded}${evaluationTotals.maxTotal ? ` / ${evaluationTotals.maxTotal}` : ""}`}
                        sx={{
                          fontWeight: 900,
                          background: "#eef2ff",
                          color: "#1e40af",
                          border: "1px solid #c7d2fe",
                        }}
                      />
                      <Chip
                        label={evaluationTotals.allShortComplete ? "Short answers graded" : "Short answers pending"}
                        sx={{
                          fontWeight: 900,
                          background: evaluationTotals.allShortComplete ? "#ecfdf3" : "#fef3c7",
                          color: evaluationTotals.allShortComplete ? "#065f46" : "#92400e",
                          border: `1px solid ${evaluationTotals.allShortComplete ? "#a7f3d0" : "#fde68a"}`,
                        }}
                      />
                      {!evaluationAvailable && (
                        <Chip
                          label="Preview mode"
                          sx={{
                            fontWeight: 900,
                            background: "#f1f5f9",
                            color: "#334155",
                            border: "1px solid #e2e8f0",
                          }}
                        />
                      )}
                    </>
                  ) : (
                    <Chip
                      label="Available after exam end"
                      sx={{
                        fontWeight: 900,
                        background: "#f1f5f9",
                        color: "#334155",
                        border: "1px solid #e2e8f0",
                      }}
                    />
                  )}
                </Box>
              </Box>

              {!effectiveEvaluationAvailable ? (
                <Box sx={{ padding: "14px", borderRadius: "12px", border: "1px solid #e5e7eb", background: "#f8fafc" }}>
                  <Box sx={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
                    <Typography sx={{ color: "#64748b", fontWeight: 800 }}>
                      Answers and evaluation will show here after the exam end time.
                    </Typography>
                    <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                      <ButtonBase
                        onClick={() => setEvaluationPreview(true)}
                        sx={{
                          padding: "8px 12px",
                          borderRadius: "10px",
                          border: "1px solid #e5e7eb",
                          background: "#ffffff",
                          fontWeight: 900,
                          color: "#0f172a",
                        }}
                      >
                        Preview UI
                      </ButtonBase>
                      <ButtonBase
                        onClick={() => {
                          setEvaluationPreview(true);
                          loadDemoSubmissionForStudent(evaluationStudentEmail);
                        }}
                        sx={{
                          padding: "8px 12px",
                          borderRadius: "10px",
                          border: "1px solid #2563eb",
                          background: "#2563eb",
                          fontWeight: 900,
                          color: "#ffffff",
                        }}
                      >
                        Preview Demo Data
                      </ButtonBase>
                    </Box>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ border: "1px solid #e5e7eb", borderRadius: "12px", overflow: "hidden" }}>
                  <Box sx={{ padding: "14px", background: "#ffffff", borderBottom: "1px solid #e5e7eb", display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
                    <FormControl size="small" sx={{ minWidth: 280 }}>
                      <InputLabel>Student</InputLabel>
                      <Select
                        label="Student"
                        value={evaluationStudentEmail || ""}
                        onChange={(e) => setEvaluationStudentEmail(String(e.target.value || ""))}
                      >
                        {students
                          .map(s => String(s.email || "").trim().toLowerCase())
                          .filter(Boolean)
                          .map(email => (
                            <MenuItem key={email} value={email}>
                              {email}
                            </MenuItem>
                          ))}
                      </Select>
                    </FormControl>

                    <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                      <ButtonBase
                        onClick={() => ensureSubmissionExists(evaluationStudentEmail)}
                        sx={{
                          padding: "8px 12px",
                          borderRadius: "10px",
                          border: "1px solid #e5e7eb",
                          background: "#ffffff",
                          fontWeight: 900,
                          color: "#0f172a",
                        }}
                      >
                        Add Submission
                      </ButtonBase>
                      <ButtonBase
                        onClick={() => loadDemoSubmissionForStudent(evaluationStudentEmail)}
                        sx={{
                          padding: "8px 12px",
                          borderRadius: "10px",
                          border: "1px solid #2563eb",
                          background: "#2563eb",
                          fontWeight: 900,
                          color: "#ffffff",
                        }}
                      >
                        Load Demo Data
                      </ButtonBase>
                      <ButtonBase
                        onClick={() => clearSubmissionForStudent(evaluationStudentEmail)}
                        disabled={!evaluationStudentEmail || !getSubmission(exam, evaluationStudentEmail)}
                        sx={{
                          padding: "8px 12px",
                          borderRadius: "10px",
                          border: "1px solid #e5e7eb",
                          background: "#ffffff",
                          fontWeight: 900,
                          color: "#0f172a",
                          opacity: (!evaluationStudentEmail || !getSubmission(exam, evaluationStudentEmail)) ? 0.5 : 1,
                          pointerEvents: (!evaluationStudentEmail || !getSubmission(exam, evaluationStudentEmail)) ? "none" : "auto",
                        }}
                      >
                        Clear Submission
                      </ButtonBase>
                    </Box>
                  </Box>

                  {(!evaluationStudentEmail || !getSubmission(exam, evaluationStudentEmail)) ? (
                    <Box sx={{ padding: "14px", background: "#f8fafc" }}>
                      <Typography sx={{ color: "#64748b", fontWeight: 800 }}>
                        No submission found for this student yet.
                      </Typography>
                    </Box>
                  ) : (
                    <TableContainer sx={{ background: "#ffffff" }}>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 900, width: 50 }}>#</TableCell>
                            <TableCell sx={{ fontWeight: 900 }}>Question</TableCell>
                            <TableCell sx={{ fontWeight: 900, width: 110 }}>Type</TableCell>
                            <TableCell sx={{ fontWeight: 900 }}>Student Answer</TableCell>
                            <TableCell sx={{ fontWeight: 900 }}>Reference</TableCell>
                            <TableCell sx={{ fontWeight: 900, width: 150 }}>Awarded</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(Array.isArray(exam.questions) ? exam.questions : []).map((q, idx) => {
                            const type = q?.type || "mcq";
                            const max = Number(q?.marks) || 0;
                            const submission = getSubmission(exam, evaluationStudentEmail);
                            const answerValue = submission?.answers?.[q?.id];
                            const selectedIndex = type === "mcq" ? getSelectedIndexFromAnswer(q, answerValue) : null;
                            const shortText = type === "short" ? getShortTextFromAnswer(answerValue) : "";
                            const correctIndex = type === "mcq" ? Number(q?.correctIndex) : null;
                            const isCorrect = type === "mcq" && selectedIndex !== null && Number.isFinite(correctIndex) && selectedIndex === correctIndex;
                            const awardedMcq = type === "mcq" ? (isCorrect ? max : 0) : null;
                            const manualShort = type === "short" ? submission?.grading?.short?.[q?.id] : null;
                            const awardedShort = type === "short" && Number.isFinite(Number(manualShort)) ? Number(manualShort) : 0;
                            const awarded = type === "mcq" ? awardedMcq : awardedShort;
                            const correctOptionText = type === "mcq"
                              ? String((Array.isArray(q?.options) ? q.options[Number(q?.correctIndex)]?.text : "") || "")
                              : "";

                            return (
                              <TableRow key={q?.id || idx} hover>
                                <TableCell sx={{ fontWeight: 900, color: "#0f172a" }}>
                                  {idx + 1}
                                </TableCell>
                                <TableCell sx={{ fontWeight: 800, color: "#0f172a" }}>
                                  {q?.title || "-"}
                                  <Typography sx={{ color: "#94a3b8", fontSize: 12, fontWeight: 700, marginTop: "2px" }}>
                                    Max: {max}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    size="small"
                                    label={(type === "mcq" ? "MCQ" : "Short")}
                                    sx={{
                                      fontWeight: 900,
                                      background: type === "mcq" ? "#ecfdf3" : "#eef2ff",
                                      color: type === "mcq" ? "#065f46" : "#1e40af",
                                      border: `1px solid ${type === "mcq" ? "#a7f3d0" : "#c7d2fe"}`,
                                    }}
                                  />
                                </TableCell>
                                <TableCell sx={{ minWidth: 260 }}>
                                  {type === "mcq" ? (
                                    <FormControl size="small" fullWidth>
                                      <InputLabel>Selected Option</InputLabel>
                                      <Select
                                        label="Selected Option"
                                        value={selectedIndex === null || selectedIndex === undefined ? "" : String(selectedIndex)}
                                        onChange={(e) => updateMcqAnswer(evaluationStudentEmail, q?.id, e.target.value)}
                                      >
                                        <MenuItem value="">
                                          <em>Not answered</em>
                                        </MenuItem>
                                        {(Array.isArray(q?.options) ? q.options : []).map((o, optionIndex) => (
                                          <MenuItem key={o?.id || optionIndex} value={String(optionIndex)}>
                                            {o?.text || `Option ${optionIndex + 1}`}
                                          </MenuItem>
                                        ))}
                                      </Select>
                                    </FormControl>
                                  ) : (
                                    <TextField
                                      size="small"
                                      variant="outlined"
                                      value={shortText}
                                      onChange={(e) => updateShortAnswer(evaluationStudentEmail, q?.id, e.target.value)}
                                      fullWidth
                                      multiline
                                      minRows={2}
                                      InputProps={{ disableUnderline: true }}
                                      sx={[styles.textField, { marginBottom: 0 }]}
                                    />
                                  )}
                                </TableCell>
                                <TableCell sx={{ minWidth: 220 }}>
                                  {type === "mcq" ? (
                                    <Typography sx={{ color: "#334155", fontWeight: 800 }}>
                                      {correctOptionText || "-"}
                                    </Typography>
                                  ) : (
                                    <Typography sx={{ color: "#334155", fontWeight: 800 }}>
                                      {String(q?.expectedAnswer || "").trim() || "-"}
                                    </Typography>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {type === "mcq" ? (
                                    <Chip
                                      label={`${awarded} / ${max}`}
                                      sx={{
                                        fontWeight: 900,
                                        background: isCorrect ? "#ecfdf3" : "#fef2f2",
                                        color: isCorrect ? "#065f46" : "#b91c1c",
                                        border: `1px solid ${isCorrect ? "#a7f3d0" : "#fecaca"}`,
                                      }}
                                    />
                                  ) : (
                                    <TextField
                                      size="small"
                                      variant="outlined"
                                      value={manualShort ?? ""}
                                      onChange={(e) => {
                                        const next = e.target.value.replace(/[^\d.]/g, "").slice(0, 6);
                                        updateShortMarks(evaluationStudentEmail, q?.id, next, max);
                                      }}
                                      fullWidth
                                      InputProps={{ disableUnderline: true }}
                                      placeholder={`0 - ${max}`}
                                      sx={[styles.textField, { marginBottom: 0 }]}
                                    />
                                  )}
                                </TableCell>
                              </TableRow>
                            );
                          })}

                          {(Array.isArray(exam.questions) ? exam.questions : []).length === 0 && (
                            <TableRow>
                              <TableCell colSpan={6}>
                                <Typography sx={{ color: "#64748b", fontWeight: 800 }}>
                                  No questions found for this exam.
                                </Typography>
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Box>
              )}
            </Box>

            <Box sx={{ gridColumn: { xs: "1 / -1", md: "1 / -1" }, marginTop: "22px" }}>
              <Divider sx={{ marginBottom: "16px" }} />
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "12px" }}>
                <Box>
                  <Typography sx={{ fontWeight: 900, color: "#0f172a" }}>
                    Result Management
                  </Typography>
                  <Typography sx={{ color: "#64748b", fontSize: "13px", fontWeight: 700 }}>
                    Export results and email students after evaluation completion.
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                  {effectiveEvaluationAvailable ? (
                    <>
                      <Chip
                        label={evaluationCompleted ? "Evaluation complete" : "Evaluation pending"}
                        sx={{
                          fontWeight: 900,
                          background: evaluationCompleted ? "#ecfdf3" : "#fef3c7",
                          color: evaluationCompleted ? "#065f46" : "#92400e",
                          border: `1px solid ${evaluationCompleted ? "#a7f3d0" : "#fde68a"}`,
                        }}
                      />
                      {!evaluationAvailable && (
                        <Chip
                          label="Preview mode"
                          sx={{
                            fontWeight: 900,
                            background: "#f1f5f9",
                            color: "#334155",
                            border: "1px solid #e2e8f0",
                          }}
                        />
                      )}
                    </>
                  ) : (
                    <Chip
                      label="Available after exam end"
                      sx={{
                        fontWeight: 900,
                        background: "#f1f5f9",
                        color: "#334155",
                        border: "1px solid #e2e8f0",
                      }}
                    />
                  )}
                </Box>
              </Box>

              {!effectiveEvaluationAvailable ? (
                <Box sx={{ padding: "14px", borderRadius: "12px", border: "1px solid #e5e7eb", background: "#f8fafc" }}>
                  <Typography sx={{ color: "#64748b", fontWeight: 800 }}>
                    Results will be available after the exam end time.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: "grid", gap: "12px" }}>
                  <Box sx={{ display: "flex", justifyContent: "flex-end", gap: "10px", flexWrap: "wrap" }}>
                    <Button
                      variant="contained"
                      onClick={exportResults}
                      sx={{
                        background: "#2563eb",
                        color: "#ffffff",
                        borderRadius: "10px",
                        padding: "10px 18px",
                        fontWeight: 900,
                        textTransform: "none",
                        "&:hover": { background: "#1d4ed8" },
                      }}
                    >
                      Export Results (Excel)
                    </Button>
                  </Box>

                  <TableContainer sx={{ border: "1px solid #e5e7eb", borderRadius: "12px", background: "#ffffff" }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 900 }}>Student Name</TableCell>
                          <TableCell sx={{ fontWeight: 900 }}>Student Email</TableCell>
                          <TableCell sx={{ fontWeight: 900, width: 110 }}>Score</TableCell>
                          <TableCell sx={{ fontWeight: 900, width: 120 }}>Total</TableCell>
                          <TableCell sx={{ fontWeight: 900, width: 140 }}>Percentage</TableCell>
                          <TableCell sx={{ fontWeight: 900, width: 110 }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: 900, textAlign: "right", width: 160 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {resultsRows.map(r => (
                          <TableRow key={r.email} hover>
                            <TableCell sx={{ fontWeight: 800, color: "#0f172a" }}>
                              {r.name || r.email.split("@")[0]}
                            </TableCell>
                            <TableCell sx={{ color: "#334155", fontWeight: 700 }}>
                              {r.email}
                            </TableCell>
                            <TableCell sx={{ fontWeight: 900, color: "#0f172a" }}>
                              {r.score}
                            </TableCell>
                            <TableCell sx={{ fontWeight: 900, color: "#0f172a" }}>
                              {r.totalMarks}
                            </TableCell>
                            <TableCell sx={{ fontWeight: 900, color: "#0f172a" }}>
                              {Number(r.percentage.toFixed(2))}%
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={r.status}
                                sx={{
                                  fontWeight: 900,
                                  background: r.status === "Pass" ? "#ecfdf3" : "#fef2f2",
                                  color: r.status === "Pass" ? "#065f46" : "#b91c1c",
                                  border: `1px solid ${r.status === "Pass" ? "#a7f3d0" : "#fecaca"}`,
                                }}
                              />
                              {hasShortQuestions && !r.shortComplete && (
                                <Typography sx={{ color: "#92400e", fontSize: 12, fontWeight: 800, marginTop: "4px" }}>
                                  Short answers pending
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell sx={{ textAlign: "right" }}>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => sendResultEmail(r)}
                                sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 800 }}
                              >
                                Send Email
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        {resultsRows.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={7}>
                              <Typography sx={{ color: "#64748b", fontWeight: 800 }}>
                                No students found.
                              </Typography>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
