import { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import swal from "sweetalert";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import {
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { loadBulkExams, saveBulkExams } from "./HrDashboard.js";

export const BulkExamsDashboardPage = () => {
  const navigate = useNavigate();
  const auth = useSelector(state => state.auth);
  const [exams, setExams] = useState([]);

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .bulk-exams-dashboard-page input:not([type]):not(.browser-default),
      .bulk-exams-dashboard-page input[type=text]:not(.browser-default),
      .bulk-exams-dashboard-page input[type=password]:not(.browser-default),
      .bulk-exams-dashboard-page input[type=email]:not(.browser-default),
      .bulk-exams-dashboard-page input[type=url]:not(.browser-default),
      .bulk-exams-dashboard-page input[type=time]:not(.browser-default),
      .bulk-exams-dashboard-page input[type=date]:not(.browser-default),
      .bulk-exams-dashboard-page input[type=datetime]:not(.browser-default),
      .bulk-exams-dashboard-page input[type=datetime-local]:not(.browser-default),
      .bulk-exams-dashboard-page input[type=tel]:not(.browser-default),
      .bulk-exams-dashboard-page input[type=number]:not(.browser-default),
      .bulk-exams-dashboard-page input[type=search]:not(.browser-default) {
        border-bottom: none !important;
        border: none !important;
        background-color: transparent !important;
        box-shadow: none !important;
        height: auto !important;
        margin: 0 !important;
        padding: 4px 0 !important;
      }

      .bulk-exams-dashboard-page .MuiInputBase-input.MuiOutlinedInput-input {
        border-bottom: none !important;
        border: none !important;
        box-shadow: none !important;
      }

      .bulk-exams-dashboard-page input:focus:not([type]):not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=text]:not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=password]:not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=email]:not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=url]:not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=time]:not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=date]:not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=datetime]:not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=datetime-local]:not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=tel]:not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=number]:not(.browser-default),
      .bulk-exams-dashboard-page input:focus[type=search]:not(.browser-default) {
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

  useEffect(() => {
    if (auth?.user?.userType !== true) {
      navigate("/dashboard", { replace: true });
      return;
    }
    setExams(loadBulkExams());
  }, [auth?.user?.userType, navigate]);

  const deleteExam = async (id) => {
    const result = await swal({
      title: "Delete Bulk Exam?",
      text: "This will remove the exam from the Bulk Exams dashboard.",
      icon: "warning",
      buttons: ["Cancel", "Delete"],
      dangerMode: true,
    });
    if (!result) return;

    const next = exams.filter(e => e.id !== id);
    setExams(next);
    saveBulkExams(next);
  };

  const statusChip = (status) => {
    const s = (status || "Draft").toString();
    const lower = s.toLowerCase();
    const color = lower === "evaluated" ? "success" : lower === "completed" ? "primary" : lower === "scheduled" ? "info" : "default";
    return <Chip label={s} color={color} variant={color === "default" ? "outlined" : "filled"} size="small" />;
  };

  if (auth?.user?.userType !== true) return null;

  return (
    <Box
      className="bulk-exams-dashboard-page"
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
            <Typography sx={{ fontSize: "28px", fontWeight: 800, color: "#0f172a" }}>
              Bulk Exams
            </Typography>
            <Typography sx={{ fontSize: "14px", color: "#475569" }}>
              Manage bulk-created exams and student assignments
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              onClick={() => navigate("/dashboard")}
              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}
            >
              Back to Dashboard
            </Button>
            <Button
              variant="contained"
              onClick={() => navigate("/dashboard/bulk-exams/create")}
              sx={{
                background: "#2563eb",
                color: "#ffffff",
                borderRadius: "10px",
                padding: "10px 18px",
                fontWeight: 800,
                textTransform: "none",
                "&:hover": { background: "#1d4ed8" },
              }}
            >
              Create Exam
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "16px",
            border: "1px solid #e5e7eb",
            boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
          }}
        >
          {exams.length === 0 ? (
            <Box sx={{ textAlign: "center", padding: "40px" }}>
              <Typography sx={{ fontWeight: 800, color: "#0f172a", marginBottom: "6px" }}>
                No bulk exams yet
              </Typography>
              <Typography sx={{ color: "#64748b" }}>
                Click Create Exam to add your first bulk exam.
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 900 }}>Exam Name</TableCell>
                    <TableCell sx={{ fontWeight: 900 }}>Exam Date</TableCell>
                    <TableCell sx={{ fontWeight: 900 }}>Students</TableCell>
                    <TableCell sx={{ fontWeight: 900 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 900, textAlign: "right" }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {exams.map((exam) => {
                    const examDate = exam.exam_date ? dayjs(exam.exam_date).format("DD MMM YYYY, HH:mm") : "-";
                    const studentsCount = Array.isArray(exam.students) ? exam.students.length : (Number(exam.students_count) || 0);
                    return (
                      <TableRow key={exam.id} hover>
                        <TableCell sx={{ fontWeight: 800, color: "#0f172a" }}>{exam.name || "-"}</TableCell>
                        <TableCell>{examDate}</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>{studentsCount}</TableCell>
                        <TableCell>{statusChip(exam.status)}</TableCell>
                        <TableCell sx={{ textAlign: "right" }}>
                          <Box sx={{ display: "inline-flex", gap: "10px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => navigate(`/dashboard/bulk-exams/${exam.id}`)}
                              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 800 }}
                            >
                              Open Exam
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => navigate(`/dashboard/bulk-exams/${exam.id}`, { state: { mode: "edit" } })}
                              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 800 }}
                            >
                              Edit Exam
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => deleteExam(exam.id)}
                              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 800, borderColor: "#ef4444", color: "#ef4444" }}
                            >
                              Delete Exam
                            </Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Box>
    </Box>
  );
};
