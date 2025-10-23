import { useState, useEffect } from "react";
import TextField from '@mui/material/TextField';
import { useNavigate } from "react-router-dom";
import moment from "moment";
import API from "../../actions/axios";

const CandidateDashboard = ({ name, student_email }) => {
    const [exam_code, setExamCode] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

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
            
            .student-container-pseudo::before {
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
            
            .student-container-pseudo::after {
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
            
            .student-button-pseudo::before {
                content: '';
                position: absolute;
                top: 0;
                left: -100%;
                width: 100%;
                height: 100%;
                background: linear-gradient(90deg, transparent, rgba(0, 212, 170, 0.3), transparent);
                transition: left 0.5s;
            }
            
            .student-button-pseudo:hover::before {
                left: 100%;
            }
            
            .student-button-pseudo:hover {
                transform: translateY(-2px);
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                background: linear-gradient(45deg, #2d2d2d, #000000) !important;
            }
            
            .student-button-pseudo:active {
                transform: translateY(0);
            }

            /* Override Materialize CSS input styles for CandidateDashboard */
            .candidate-dashboard-container input:not([type]):not(.browser-default),
            .candidate-dashboard-container input[type=text]:not(.browser-default),
            .candidate-dashboard-container input[type=password]:not(.browser-default),
            .candidate-dashboard-container input[type=email]:not(.browser-default),
            .candidate-dashboard-container input[type=url]:not(.browser-default),
            .candidate-dashboard-container input[type=time]:not(.browser-default),
            .candidate-dashboard-container input[type=date]:not(.browser-default),
            .candidate-dashboard-container input[type=datetime]:not(.browser-default),
            .candidate-dashboard-container input[type=datetime-local]:not(.browser-default),
            .candidate-dashboard-container input[type=tel]:not(.browser-default),
            .candidate-dashboard-container input[type=number]:not(.browser-default),
            .candidate-dashboard-container input[type=search]:not(.browser-default) {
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
            .candidate-dashboard-container input:focus:not([type]):not(.browser-default),
            .candidate-dashboard-container input:focus[type=text]:not(.browser-default),
            .candidate-dashboard-container input:focus[type=password]:not(.browser-default),
            .candidate-dashboard-container input:focus[type=email]:not(.browser-default),
            .candidate-dashboard-container input:focus[type=url]:not(.browser-default),
            .candidate-dashboard-container input:focus[type=time]:not(.browser-default),
            .candidate-dashboard-container input:focus[type=date]:not(.browser-default),
            .candidate-dashboard-container input:focus[type=datetime]:not(.browser-default),
            .candidate-dashboard-container input:focus[type=datetime-local]:not(.browser-default),
            .candidate-dashboard-container input:focus[type=tel]:not(.browser-default),
            .candidate-dashboard-container input:focus[type=number]:not(.browser-default),
            .candidate-dashboard-container input:focus[type=search]:not(.browser-default) {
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

    // Consistent TextField styling (same as your dialog and LogsTable)
    const textFieldStyles = {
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
            borderImage: 'none',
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
        // Remove all underlines for standard variant (comprehensive approach)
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
    };

    const checkExamCode = () => {
        // send exam code to server
        API.get(`/api/exams/examByCode?exam_code=${exam_code}`)
        .then(function (response) {
            // if exam code is right
            console.log(response);
            let date_string = response.data.date_time_start;
            const exam_date_time_start = new Date(date_string);
            const exam_date_time_end = moment(exam_date_time_start).add(response.data.duration, 'm').toDate();
            const curr_date_time = new Date();

            // if exam has begun but not ended, then allow user to enter
            if(curr_date_time >= exam_date_time_start && curr_date_time < exam_date_time_end){
                
              // calculate time remaining
                var diff = Math.abs(exam_date_time_end - curr_date_time);
                var diff_mins = Math.floor((diff/1000)/60);
                var diff_secs = Math.floor(diff/1000)%60;
                console.log(diff, diff_mins, diff_secs);
                setError("Starting exam");
                // pass data to exam page and start the exam
                let data={
                    exam_code: exam_code,
                    student_name: name,
                    student_email: student_email,
                    exam_link: response.data.exam_link,
                    prof_email: response.data.prof_email,
                    mins_left: diff_mins,
                    secs_left: diff_secs,
                };
                navigate('/pre-verify', { state: data });
                 
            }

            // if current time is after exam end time, show error
            else if(curr_date_time >= exam_date_time_end){
                setError("Exam has already ended");
            }

            // if current time is before exam start, show error
            else {
                setError("Exam has not started now");
            }
          })

          .catch(function (error) {
            // if exam code is invalid show error
            console.log(error);
            setError("Exam code is invalid");
          });
    };

    return (
        <div 
            className="student-container-pseudo responsive-container candidate-dashboard-container" 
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
            <div 
                className="responsive-card" 
                style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '20px',
                    padding: '40px',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(0, 0, 0, 0.1)',
                    width: '100%',
                    maxWidth: '600px',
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
                        background: 'linear-gradient(45deg, #000000, #2d2d2d, #00d4aa)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                        fontFamily: 'Roboto, monospace'
                    }}
                >
                    <b>Hey there,</b> {name?.split(" ")[0]}
                </h1>
                
                <p style={{color: '#666666', fontSize: '1.1rem', marginBottom: '30px', fontWeight: '400'}}>
                    Please enter the Interview Code to start
                </p>
                
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '20px',
                    alignItems: 'center'
                }}>
                    <TextField
                        autoFocus
                        variant="outlined"
                        id="exam_code"
                        label="Exam Code"
                        type="text"
                        fullWidth
                        required
                        value={exam_code}
                        onChange={(e) => setExamCode(e.target.value)}
                        placeholder="e.g., ABC123"
                        InputProps={{ 
                            disableUnderline: true,
                            className: 'browser-default'
                        }}
                        sx={textFieldStyles}
                    />                    
                    <div style={{
                        display: 'flex',
                        flexDirection: 'row',
                        gap: '20px',
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexWrap: 'wrap'
                    }}>
                        <button
                            className="student-button-pseudo"
                            onClick={checkExamCode}
                            style={{
                                padding: '15px 30px',
                                background: 'linear-gradient(45deg, #000000, #2d2d2d)',
                                border: 'none',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '16px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                minWidth: '200px',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            Start Exam
                        </button>
                    </div>
                    
                    {error && (
                        <div style={{
                            padding: '12px 20px',
                            borderRadius: '8px',
                            backgroundColor: error === "Starting exam" ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
                            border: `1px solid ${error === "Starting exam" ? 'rgba(76, 175, 80, 0.3)' : 'rgba(244, 67, 54, 0.3)'}`,
                            color: error === "Starting exam" ? '#4CAF50' : '#f44336',
                            fontSize: '14px',
                            fontWeight: '500',
                            textAlign: 'center',
                            marginTop: '10px'
                        }}>
                            {error}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CandidateDashboard;
