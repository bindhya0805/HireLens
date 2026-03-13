import { useState, useMemo, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import SearchIcon from '@mui/icons-material/Search';
import TablePagination from '@mui/material/TablePagination';
import LogDetails from './logDetails';
import { DatePicker } from 'antd';
import dayjs from 'dayjs';
import { FiFileText } from "react-icons/fi";
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import { IoCopyOutline } from "react-icons/io5";
import { Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Button } from '@mui/material';

export const LogsTable = ({codes, codesLoading, codesError, onCreateExam, onCreateBulkExam}) => {
  const EVAL_STORAGE_KEY = "hirelens_exam_evaluations_v1";
  const [selectedExamCode, setSelectedExamCode] = useState(null);
  const [showLogDetails, setShowLogDetails] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [emailFilter, setEmailFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [evaluationByCode, setEvaluationByCode] = useState({});
  const [evaluationOpen, setEvaluationOpen] = useState(false);
  const [evaluationCode, setEvaluationCode] = useState("");
  const [evaluationMarks, setEvaluationMarks] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(EVAL_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      setEvaluationByCode(parsed && typeof parsed === "object" ? parsed : {});
    } catch (_e) {
      setEvaluationByCode({});
    }
  }, []);

  const openEvaluation = (examCode) => {
    const existing = evaluationByCode?.[examCode];
    setEvaluationCode(examCode);
    setEvaluationMarks(existing?.marks === null || existing?.marks === undefined ? "" : String(existing.marks));
    setEvaluationOpen(true);
  };

  const closeEvaluation = () => {
    setEvaluationOpen(false);
    setEvaluationCode("");
    setEvaluationMarks("");
  };

  const saveEvaluation = () => {
    const marksRaw = String(evaluationMarks ?? "").trim();
    const marksNumber = marksRaw === "" ? null : Number(marksRaw);
    if (marksRaw !== "" && (!Number.isFinite(marksNumber) || marksNumber < 0)) {
      return;
    }
    const next = {
      ...(evaluationByCode || {}),
      [evaluationCode]: {
        marks: marksNumber,
        method: "manual",
        updated_at: new Date().toISOString(),
      },
    };
    setEvaluationByCode(next);
    try {
      localStorage.setItem(EVAL_STORAGE_KEY, JSON.stringify(next));
    } catch (_e) {}
    closeEvaluation();
  };

  // Add CSS injection to handle Materialize conflicts (same as your dialog)
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      /* Override Materialize CSS input styles for consistency */
      .logs-table-container input:not([type]):not(.browser-default),
      .logs-table-container input[type=text]:not(.browser-default),
      .logs-table-container input[type=search]:not(.browser-default) {
        border-bottom: none !important;
        border: none !important;
        background-color: transparent !important;
        box-shadow: none !important;
        height: auto !important;
        margin: 0 !important;
        padding: 4px 0 !important;
      }
      
      .MuiInputBase-input.MuiOutlinedInput-input {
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
    setPage(0);
  }, [activeTab]);

  useEffect(() => {
    setPage(0);
  }, [emailFilter, dateFilter]);

  const handleRowClick = (codeData, has_candidate_attended) => {
    if (!has_candidate_attended) {
      return;
    }
    setSelectedExamCode(codeData);
    setShowLogDetails(true);
  };

  const handleBackToCodes = () => {
    setShowLogDetails(false);
    setSelectedExamCode(null);
  };

  const handleTabChange = (_event, newValue) => {
    setActiveTab(newValue);
  };

  const handlePageChange = (_event, newPage) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const formatDate = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const formatTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const filteredAndCategorizedCodes = useMemo(() => {
    if (!codes || codes.length === 0) return { all: [], active: [], expiredAttended: [], expiredNotAttended: [] };

    const filtered = codes.filter(code => {
      const q = emailFilter.trim().toLowerCase();
      const emailMatch = q === '' || code.candidate_mail.toLowerCase().includes(q);
      const codeMatch = q === '' || (code.exam_code || '').toLowerCase().includes(q);
      
      const rowDate = dayjs(code.date_time_start);
      const rowDateStr = rowDate.format('DD-MM-YYYY');
      
      const dateMatch = dateFilter === '' || rowDateStr === dateFilter;
      
      return (emailMatch || codeMatch) && dateMatch;
    });

    const active = filtered.filter(code => !code.expired);
    const expiredAttended = filtered.filter(code => code.expired && code.has_candidate_attended);
    const expiredNotAttended = filtered.filter(code => code.expired && !code.has_candidate_attended);

    return { all: filtered, active, expiredAttended, expiredNotAttended };
  }, [codes, emailFilter, dateFilter]);

  const getCurrentTabData = () => {
    switch (activeTab) {
      case 0: return filteredAndCategorizedCodes.all;
      case 1: return filteredAndCategorizedCodes.active;
      case 2: return filteredAndCategorizedCodes.expiredAttended;
      case 3: return filteredAndCategorizedCodes.expiredNotAttended;
      default: return [];
    }
  };

  const currentTabData = getCurrentTabData();

  const paginatedData = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return currentTabData.slice(startIndex, startIndex + rowsPerPage);
  }, [currentTabData, page, rowsPerPage]);

  const renderList = (data) => (
    <Paper
      sx={{
        width: '100%',
        borderRadius: '12px',
        boxShadow: 'none',
      }}
    >
      {data.map((codeData, index) => {
        const evaluation = evaluationByCode?.[codeData.exam_code];
        const statusLabel = !codeData.expired
          ? 'Active'
          : codeData.has_candidate_attended
            ? 'Attended'
            : 'Not Attended';
        const statusTextColor = !codeData.expired
          ? '#065f46'
          : codeData.has_candidate_attended
            ? '#1d4ed8'
            : '#b45309';
        const statusBgColor = !codeData.expired
          ? '#ecfdf3'
          : codeData.has_candidate_attended
            ? '#dbeafe'
            : '#fef3c7';

        return (
          <Box
            key={`${codeData.exam_code}-${index}`}
            sx={{
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '16px',
              transition: 'all 0.2s ease',
              marginBottom: 1,
              '&:hover': {
                backgroundColor: '#f8fafc',
              },
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', lg: 'row' },
                alignItems: { lg: 'center' },
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 2,
                  flex: 1,
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    backgroundColor: '#e0e7ff',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <FiFileText style={{ width: 24, height: 24, color: '#4f46e5' }} />
                </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    marginBottom: '8px',
                  }}
                >
                  <Typography
                    component="span"
                    sx={{ color: '#111827', fontWeight: 500 }}
                  >
                    Exam Code:
                  </Typography>
                  <Box
                    sx={{
                      color: '#4f46e5',
                      backgroundColor: '#eef2ff',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      textTransform: 'none',
                      minWidth: 'auto',
                      fontSize: '14px',
                      fontFamily: 'monospace',
                      '&:hover': {
                        backgroundColor: '#ddd6fe',
                      },
                    }}
                  >
                    {codeData.exam_code}
                  </Box>
                  <IconButton
                    onClick={() => navigator.clipboard.writeText(codeData.exam_code)}
                    size="small"
                    sx={{
                      color: '#9ca3af',
                      backgroundColor: 'transparent',
                      '&:hover': {
                        color: '#4b5563',
                      },
                      '&:focus': {
                        backgroundColor: 'transparent',
                      },
                    }}
                  >
                    <IoCopyOutline style={{ width: 16, height: 16 }} />
                  </IconButton>
                </Box>
                <div style={{ display: 'flex', gap: '14px', marginTop: 8, color: '#64748b', fontSize: 12 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <PersonOutlineOutlinedIcon fontSize="small" /> {codeData.candidate_mail}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <EventOutlinedIcon fontSize="small" /> {formatDate(codeData.date_time_start)}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AccessTimeOutlinedIcon fontSize="small" /> {formatTime(codeData.date_time_start)}
                  </span>
                  {codeData.duration ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <TimerOutlinedIcon fontSize="small" /> {codeData.duration} min
                    </span>
                  ) : null}
                </div>
              </Box>
            </Box>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                background: statusBgColor,
                color: statusTextColor,
                padding: '6px 10px',
                borderRadius: '999px',
                fontSize: 12,
                fontWeight: 700,
                border: '1px solid #e5e7eb'
              }}>{statusLabel}</span>
              {codeData.expired && codeData.has_candidate_attended && evaluation?.marks !== null && evaluation?.marks !== undefined ? (
                <span style={{
                  background: '#ecfdf3',
                  color: '#065f46',
                  padding: '6px 10px',
                  borderRadius: '999px',
                  fontSize: 12,
                  fontWeight: 800,
                  border: '1px solid #a7f3d0'
                }}>
                  Marks: {evaluation.marks}
                </span>
              ) : null}
              <button
                onClick={() => codeData.has_candidate_attended && handleRowClick(codeData.exam_code, true)}
                disabled={!codeData.has_candidate_attended}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #e5e7eb',
                  background: codeData.has_candidate_attended ? '#ffffff' : '#f5f5f5',
                  color: '#0f172a',
                  fontWeight: 600,
                  cursor: codeData.has_candidate_attended ? 'pointer' : 'not-allowed',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: codeData.has_candidate_attended ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'
                }}
              >
                <OpenInNewOutlinedIcon fontSize="small" /> View Logs
              </button>
              <button
                onClick={() => openEvaluation(codeData.exam_code)}
                disabled={!codeData.expired || !codeData.has_candidate_attended}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #e5e7eb',
                  background: codeData.expired && codeData.has_candidate_attended ? '#ffffff' : '#f5f5f5',
                  color: '#0f172a',
                  fontWeight: 600,
                  cursor: codeData.expired && codeData.has_candidate_attended ? 'pointer' : 'not-allowed',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: codeData.expired && codeData.has_candidate_attended ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'
                }}
              >
                Manual Evaluate
              </button>
            </div>
          </Box>
          </Box>
        );
      })}

      <TablePagination
        component="div"
        count={currentTabData.length}
        page={page}
        onPageChange={handlePageChange}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleRowsPerPageChange}
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage="Rows per page:"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} of ${count !== -1 ? count : `more than ${to}`}`}
        sx={{
          borderTop: '1px solid #e0e0e0',
          '& .MuiTablePagination-toolbar': { paddingLeft: '16px', paddingRight: '16px' },
          '& .MuiTablePagination-selectLabel': { fontSize: '14px', color: '#666' },
          '& .MuiTablePagination-displayedRows': { fontSize: '14px', color: '#666' },
          '& .MuiTablePagination-select': { fontSize: '14px' },
          '& .MuiIconButton-root': {
            color: '#667eea',
            backgroundColor: 'transparent',
            '&:hover': { backgroundColor: 'rgba(102, 126, 234, 0.08)' },
            '&.Mui-disabled': { color: '#ccc' },
          },
        }}
      />
    </Paper>
  );

  return (
    <Box sx={{ width: '100%' }} className="logs-table-container">
      <Dialog open={evaluationOpen} onClose={closeEvaluation} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 900 }}>Manual Evaluation</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "#64748b", fontSize: 13, fontWeight: 700, marginBottom: "10px" }}>
            Exam Code: <span style={{ fontFamily: "monospace", color: "#0f172a" }}>{evaluationCode}</span>
          </Typography>
          <TextField
            label="Marks"
            variant="outlined"
            value={evaluationMarks}
            onChange={(e) => setEvaluationMarks(e.target.value.replace(/[^\d.]/g, "").slice(0, 6))}
            fullWidth
            InputProps={{ disableUnderline: true }}
            sx={{ marginTop: 1 }}
          />
          <Typography sx={{ color: "#94a3b8", fontSize: 12, fontWeight: 700, marginTop: "8px" }}>
            AI Evaluation is a future feature.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ padding: "14px 18px 18px" }}>
          <Button onClick={closeEvaluation} variant="outlined" sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 800 }}>
            Cancel
          </Button>
          <Button onClick={saveEvaluation} variant="contained" disableElevation sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 900 }}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
      {/* Filters Bar */}
      <div style={{
        background: '#ffffff',
        borderRadius: '16px',
        padding: '16px',
        marginBottom: '20px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flex: 1 }}>
          {/* Search pill */}
          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: '#f3f4f6',
            borderRadius: '12px',
            padding: '8px 10px',
            border: '1px solid #e5e7eb'
          }}>
            <SearchIcon sx={{ color: '#9aa2af' }} />
            <TextField
              placeholder="Search by email or exam code..."
              variant="standard"
              value={emailFilter}
              onChange={(e) => setEmailFilter(e.target.value)}
              InputProps={{
                disableUnderline: true,
                className: 'browser-default'
              }}
              sx={{
                flex: 1,
                '& .MuiInputBase-input': {
                  padding: 0,
                  fontSize: '14px',
                  color: '#0f172a'
                }
              }}
            />
          </div>

          {/* Date pill */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: '#f3f4f6',
            borderRadius: '12px',
            padding: '6px 10px',
            border: '1px solid #e5e7eb'
          }}>
            <DatePicker
              className="custom-datepicker"
              placeholder="Select a date"
              format="DD-MM-YYYY"
              value={dateFilter ? dayjs(dateFilter, 'DD-MM-YYYY') : null}
              onChange={(date) => setDateFilter(date ? date.format('DD-MM-YYYY') : '')}
              popupClassName="custom-datepicker-popup"
              style={{
                minWidth: '160px',
                height: '32px',
                background: 'transparent',
                border: 'none',
                boxShadow: 'none',
              }}
              popupStyle={{ zIndex: 99999 }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => onCreateBulkExam && onCreateBulkExam()}
            style={{
              height: '40px',
              padding: '0 18px',
              borderRadius: '10px',
              border: '1px solid #2563eb',
              background: '#ffffff',
              color: '#2563eb',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            Bulk Exams
          </button>

          <button
            onClick={() => onCreateExam && onCreateExam()}
            style={{
              height: '40px',
              padding: '0 18px',
              borderRadius: '10px',
              border: 'none',
              background: '#2563eb',
              color: '#fff',
              boxShadow: '0 6px 14px rgba(37,99,235,0.25)',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            +  Create New Exam
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        background: '#ffffff',
        borderRadius: '16px',
        padding: '24px',
        marginBottom: '20px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
      }}>
        {codesLoading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Typography>Loading your exam codes...</Typography>
          </div>
        ) : codesError ? (
          <div style={{
            color: "#ff4757",
            padding: '20px',
            background: 'rgba(255, 71, 87, 0.1)',
            borderRadius: '8px',
            border: '1px solid rgba(255, 71, 87, 0.2)',
            textAlign: 'center',
            fontWeight: '500'
          }}>
            {codesError}
          </div>
        ) : codes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Typography color="text.secondary">No exam codes found</Typography>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
              <Tabs 
                value={activeTab} 
                onChange={handleTabChange} 
                centered
                sx={{
                  '& .MuiTab-root': {
                    fontWeight: '600',
                    fontSize: '14px',
                    textTransform: 'none',
                    minWidth: '140px',
                    '&:nth-of-type(1)': { color: '#0f172a', background: 'transparent' },
                    '&:nth-of-type(2)': { color: '#10b981', background: 'transparent' },
                    '&:nth-of-type(3)': { color: '#3b82f6', background: 'transparent' }, 
                    '&:nth-of-type(4)': { color: '#f59e0b', background: 'transparent' },
                  },
                  '& .Mui-selected': {
                    '&:nth-of-type(1)': { color: '#0f172a !important' },
                    '&:nth-of-type(2)': { color: '#10b981 !important' },
                    '&:nth-of-type(3)': { color: '#3b82f6 !important' },
                    '&:nth-of-type(4)': { color: '#f59e0b !important' },
                    fontWeight: '700'
                  },
                  '& .MuiTabs-indicator': {
                    backgroundColor: activeTab === 0 ? '#0f172a' : 
                      activeTab === 1 ? '#10b981' : activeTab === 2 ? '#3b82f6' : '#f59e0b',
                    height: '3px',
                    borderRadius: '3px'
                  }
                }}
              >
                <Tab 
                  label={`All Exams (${filteredAndCategorizedCodes.all.length})`}
                  sx={{ color: '#0f172a' }}
                />
                <Tab 
                  label={`Active (${filteredAndCategorizedCodes.active.length})`}
                  sx={{ color: '#10b981' }}
                />
                <Tab 
                  label={`Attended (${filteredAndCategorizedCodes.expiredAttended.length})`}
                  sx={{ color: '#3b82f6' }}
                />
                <Tab 
                  label={`Not Attended (${filteredAndCategorizedCodes.expiredNotAttended.length})`}
                  sx={{ color: '#f59e0b' }}
                />
              </Tabs>
            </Box>

            {/* Tab Content */}
            {currentTabData.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Typography color="text.secondary">
                  No exam codes found in this category
                </Typography>
              </div>
            ) : (
              renderList(paginatedData)
            )}
          </>
        )}
      </div>
      
      {showLogDetails && selectedExamCode && (
        <LogDetails 
          examCode={selectedExamCode}
          onBack={handleBackToCodes}
        />
      )}
    </Box>
  );
};
