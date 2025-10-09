import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import TextField from '@mui/material/TextField';
import { connect } from "react-redux";
import { logoutUser } from "../../actions/authActions";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import moment from "moment";
import API_BASE_URL from "../../config/api";

function StudentDashboard(props) {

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
        `;
        document.head.appendChild(style);

        return () => {
            if (document.head.contains(style)) {
                document.head.removeChild(style);
            }
        };
    }, []);

    /**
     * This function is called when student enters exam code to start the exam
     * It checks the exam code, if invalid it displays error
     * If valid, it uses the start time and duration to find if exam is running or not
     * If running it allows student to enter, else displays error
     */
    function checkExamCode(){

        // send exam code to server
        axios.get(`${API_BASE_URL}/api/exams/examByCode?exam_code=${exam_code}`)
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
                    student_name: props.name,
                    student_email: props.student_email,
                    exam_link: response.data.exam_link,
                    prof_email: response.data.prof_email,
                    mins_left: diff_mins,
                    secs_left: diff_secs,
                };
                navigate('/test', { state: data });
                 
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
    }

    return (
    <div 
      className="student-container-pseudo responsive-container" 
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
                    <b>Hey there,</b> {props.name?.split(" ")[0]}
                </h1>
                
                <p style={{color: '#666666', fontSize: '1.1rem', marginBottom: '30px', fontWeight: '400'}}>
                    Please enter the Exam Code to start the exam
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
                        required={true}
                        value={exam_code}
                        onChange={(e)=>setExamCode(e.target.value)}
                        style={{
                            width: '300px',
                            backgroundColor: 'rgba(255, 255, 255, 0.9)'
                        }}
                        InputProps={{
                            style: {
                                borderRadius: '12px',
                                fontSize: '16px'
                            }
                        }}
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
                        
                        <button
                            className="student-button-pseudo"
                            onClick={props.logoutUser}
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
                            Logout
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
    )
}

StudentDashboard.propTypes = {
    logoutUser: PropTypes.func.isRequired,
    auth: PropTypes.object.isRequired
};

const mapStateToProps = state => ({
    auth: state.auth
});

export default connect(
    mapStateToProps,
    { logoutUser }
)(StudentDashboard);