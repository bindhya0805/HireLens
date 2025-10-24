import { useState, useMemo, useEffect } from 'react';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import TablePagination from '@mui/material/TablePagination';
import LogDetails from './logDetails';
import { DatePicker } from 'antd';
import dayjs from 'dayjs';

export const LogsTable = ({codes, codesLoading, codesError}) => {
  const [selectedExamCode, setSelectedExamCode] = useState(null);
  const [showLogDetails, setShowLogDetails] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [emailFilter, setEmailFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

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

  // Consistent TextField styling (same as your dialog)
  const textFieldStyles = {
    '& .MuiInputLabel-root': {
      color: '#64748b',
      fontWeight: 500,
      fontSize: '14px',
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
      border: 'none !important',
      borderBottom: 'none !important',
      boxShadow: 'none !important',
      '&::placeholder': {
        color: '#bfbfbf',
        opacity: 1,
      },
      '&:focus': {
        border: 'none !important',
        borderBottom: 'none !important',
        boxShadow: 'none !important',
        outline: 'none !important',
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
    // Handle InputAdornment styles
    '& .MuiInputAdornment-root': {
      marginRight: '8px',
    },
  };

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

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString.endsWith('Z') ? dateTimeString : dateTimeString + 'Z');
    
    return date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit', 
      day: '2-digit',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const filteredAndCategorizedCodes = useMemo(() => {
    if (!codes || codes.length === 0) return { active: [], expiredAttended: [], expiredNotAttended: [] };

    const filtered = codes.filter(code => {
      const emailMatch = emailFilter === '' || 
        code.candidate_mail.toLowerCase().includes(emailFilter.toLowerCase());
      
      const rowDate = new Date(code.date_time_start.endsWith('Z') ? code.date_time_start : code.date_time_start + 'Z');
      const rowDateStr = dayjs(rowDate).format('DD-MM-YYYY');
      const dateMatch = dateFilter === '' || rowDateStr.includes(dateFilter);
      
      return emailMatch && dateMatch;
    });

    const active = filtered.filter(code => !code.expired);
    const expiredAttended = filtered.filter(code => code.expired && code.has_candidate_attended);
    const expiredNotAttended = filtered.filter(code => code.expired && !code.has_candidate_attended);

    return { active, expiredAttended, expiredNotAttended };
  }, [codes, emailFilter, dateFilter]);

  const getCurrentTabData = () => {
    switch (activeTab) {
      case 0: return filteredAndCategorizedCodes.active;
      case 1: return filteredAndCategorizedCodes.expiredAttended;
      case 2: return filteredAndCategorizedCodes.expiredNotAttended;
      default: return [];
    }
  };

  const currentTabData = getCurrentTabData();

  const paginatedData = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return currentTabData.slice(startIndex, startIndex + rowsPerPage);
  }, [currentTabData, page, rowsPerPage]);

  const renderTable = (data) => (
    <Paper sx={{ 
      width: '100%',
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
    }}>
      <TableContainer sx={{ height: '92.5vh' }}>
        <Table sx={{ minWidth: 550 }} aria-label="exam codes table">
          <TableHead>
            <TableRow sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}>
              <TableCell sx={{ 
                color: 'white', 
                fontWeight: 'bold',
                fontSize: '14px'
              }}>
                S.No
              </TableCell>
              <TableCell sx={{ 
                color: 'white', 
                fontWeight: 'bold',
                fontSize: '14px',
              }}>
                Exam Code
              </TableCell>
              <TableCell sx={{ 
                color: 'white', 
                fontWeight: 'bold',
                fontSize: '14px'
              }}>
                Candidate Email
              </TableCell>
              <TableCell sx={{ 
                color: 'white', 
                fontWeight: 'bold',
                fontSize: '14px'
              }}>
                Exam Date & Time
              </TableCell>
              <TableCell sx={{ 
                color: 'white', 
                fontWeight: 'bold',
                fontSize: '14px'
              }} align="center">
                Code Status
              </TableCell>
              <TableCell sx={{ 
                color: 'white', 
                fontWeight: 'bold',
                fontSize: '14px'
              }} align="center">
                Action
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((codeData, index) => (
              <TableRow
                key={index}
                onClick={() => handleRowClick(codeData.exam_code, codeData.has_candidate_attended)}
                sx={{
                  cursor: codeData.has_candidate_attended ? 'pointer' : 'default',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(102, 126, 234, 0.08)',
                    transform: 'scale(1.00)',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                  },
                  '&:nth-of-type(odd)': {
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  },
                }}
              >
                <TableCell component="th" scope="row" sx={{ 
                  fontWeight: '600',
                  color: '#333'
                }}>
                  {page * rowsPerPage + index + 1}
                </TableCell>
                <TableCell sx={{ 
                  fontWeight: '700',
                  color: '#667eea',
                  fontSize: '16px',
                  letterSpacing: '0.5px'
                }}>
                  {codeData.exam_code}
                </TableCell>
                <TableCell sx={{ 
                  color: '#666',
                  fontSize: '14px'
                }}>
                  {codeData.candidate_mail}
                </TableCell>                     
                <TableCell sx={{ 
                  fontWeight: '700',
                  color: '#667eea',
                  fontSize: '16px',
                  letterSpacing: '0.5px'
                }}>
                  {formatDateTime(codeData.date_time_start)}
                </TableCell>
                <TableCell align="center">
                  <span style={{
                    background: codeData.expired 
                      ? 'linear-gradient(45deg, #ff4757, #ff3742)' 
                      : 'linear-gradient(45deg, #2ed573, #17c0eb)',
                    color: 'white',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    display: 'inline-block',
                    minWidth: '70px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
                  }}>
                    {codeData.expired ? 'Expired' : 'Active'}
                  </span>
                </TableCell>
                <TableCell align="center">
                  <span style={{
                    color: '#667eea',
                    fontSize: '12px',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px'
                  }}>
                    {codeData.has_candidate_attended === true ? (
                      <>
                        <span>Click to view logs</span>
                        <span style={{ fontSize: '14px' }}>→</span>
                      </>
                    ) : 'Not Attended'}                          
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        component="div"
        count={currentTabData.length}
        page={page}
        onPageChange={handlePageChange}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleRowsPerPageChange}
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage="Rows per page:"
        labelDisplayedRows={({ from, to, count }) => 
          `${from}–${to} of ${count !== -1 ? count : `more than ${to}`}`
        }
        sx={{
          borderTop: '1px solid #e0e0e0',
          '& .MuiTablePagination-toolbar': {
            paddingLeft: '16px',
            paddingRight: '16px',
          },
          '& .MuiTablePagination-selectLabel': {
            fontSize: '14px',
            color: '#666',
          },
          '& .MuiTablePagination-displayedRows': {
            fontSize: '14px',
            color: '#666',
          },
          '& .MuiTablePagination-select': {
            fontSize: '14px',
          },
          '& .MuiIconButton-root': {
            color: '#667eea',
            backgroundColor: 'transparent',
            '&:hover': {
              backgroundColor: 'rgba(102, 126, 234, 0.08)',
            },
            '&.Mui-disabled': {
              color: '#ccc',
            },
          },
        }}
      />
    </Paper>
  );

  return (
    <Box sx={{ width: '100%' }} className="logs-table-container">
      {/* Header Section */}
      <div style={{
        textAlign: 'center',
        marginBottom: '30px',
      }}>
        <h2 style={{
          fontSize: '1.8rem',
          fontWeight: '700',
          marginBottom: '10px',
          background: 'linear-gradient(45deg, #000000, #2d2d2d, #00d4aa)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontFamily: 'Roboto, monospace',
          marginTop: '0px',
        }}>
          Interview Logs Dashboard
        </h2>
        <p style={{
          color: '#666666',
          fontSize: '1rem',
          marginBottom: '10px',
          fontWeight: '400'
        }}>
          Select an exam code to view candidate activity logs and proctoring data.
        </p>
      </div>

      {/* Filters Section */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '15px',
        padding: '20px',
        marginBottom: '20px',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
      }}>
        <Typography variant="h6" component="div" sx={{ 
          mb: 2, 
          textAlign: 'center',
          fontWeight: '600',
          color: '#333'
        }}>
          Filter Options
        </Typography>
        
        <div style={{
          display: 'flex',
          gap: '20px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <TextField
            placeholder="Search by email"
            variant="outlined"
            size="small"
            value={emailFilter}
            onChange={(e) => setEmailFilter(e.target.value)}
            sx={{
              minWidth: '250px',
              ...textFieldStyles
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#64748b' }} />
                </InputAdornment>
              ),
              disableUnderline: true,
              className: 'browser-default'
            }}
          />
          
          <DatePicker
            placeholder="Select date"
            format="DD-MM-YYYY"
            value={dateFilter ? dayjs(dateFilter, 'DD-MM-YYYY') : null}
            onChange={(date) => setDateFilter(date ? date.format('DD-MM-YYYY') : '')}
            style={{
              minWidth: '280px',
              height: '40px',
              backgroundColor: '#fafafa',
              borderRadius: '6px'
            }}
            popupStyle={{ zIndex: 99999 }}
          />
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '15px',
        padding: '25px',
        marginBottom: '20px',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)'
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
                    '&:nth-of-type(1)': { color: '#2ed573', background: 'transparent' },
                    '&:nth-of-type(2)': { color: '#ff6b6b', background: 'transparent' }, 
                    '&:nth-of-type(3)': { color: '#ffa502', background: 'transparent' },
                  },
                  '& .Mui-selected': {
                    '&:nth-of-type(1)': { color: '#2ed573 !important' },
                    '&:nth-of-type(2)': { color: '#ff6b6b !important' },
                    '&:nth-of-type(3)': { color: '#ffa502 !important' },
                    fontWeight: '700'
                  },
                  '& .MuiTabs-indicator': {
                    backgroundColor: activeTab === 0 ? '#2ed573' : 
                      activeTab === 1 ? '#ff6b6b' : '#ffa502',
                    height: '3px'
                  }
                }}
              >
                <Tab 
                  label={`Active (${filteredAndCategorizedCodes.active.length})`}
                  sx={{ color: '#2ed573' }}
                />
                <Tab 
                  label={`Ended & Attended (${filteredAndCategorizedCodes.expiredAttended.length})`}
                  sx={{ color: '#ff6b6b' }}
                />
                <Tab 
                  label={`Expired & Not Attended (${filteredAndCategorizedCodes.expiredNotAttended.length})`}
                  sx={{ color: '#ffa502' }}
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
              renderTable(paginatedData)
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
