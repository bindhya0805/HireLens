import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import React, { useState } from "react";
import { ImageWithFallback } from "../../utils/ImageWithFallback";
import {
  Button,
  Card,
  CardContent,
  Tabs,
  Tab,
  Box,
  Typography
} from "@mui/material";
import ShieldIcon from "@mui/icons-material/Shield";
import EmailIcon from "@mui/icons-material/Email";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import VideoCallIcon from "@mui/icons-material/VideoCall";
import BarChartIcon from "@mui/icons-material/BarChart";
import AssignmentIcon from "@mui/icons-material/Assignment";
import VideocamIcon from "@mui/icons-material/Videocam";
import WarningIcon from "@mui/icons-material/Warning";
import TimelineIcon from "@mui/icons-material/Timeline";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const Landing = () => {
  const auth = useSelector((state) => state.auth);
  const [tab, setTab] = useState(0);

  if (auth?.isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const pageContainer = {
    background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)",
    position: "relative",
  };

  const mainContent = {
    margin: "0 auto",
    padding: "24px",
  };

  const gridStyleLg = {
    display: "grid",
    gridTemplateColumns: "1.2fr 0.8fr",
    gap: "150px",
    alignItems: "center",
    marginTop: 50,
  };

  const dividerStyle = {
    display: "inline-block",
    width: 1,
    height: 35,
    background: "#cbd5e1",
    marginLeft: 12,
    marginRight: 12,
  };

  const badge = {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    background: "#e0e7ff",
    color: "#4338ca",
    padding: "8px 16px",
    borderRadius: 9999,
    marginBottom: 24,
    fontWeight: 600,
  };

  const h1Style = {
    color: "#0f172a",
    fontSize: "2.75rem",
    fontWeight: 800,
    marginBottom: 24,
    lineHeight: 1.15,
  };

  const subtitle = {
    color: "#475569",
    fontSize: "1.125rem",
    marginBottom: 32,
    lineHeight: 1.75,
  };

  const statsGrid = {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 24,
    marginTop: 16,
  };

  const statNum = { color: "#4338ca", fontWeight: 350, marginBottom: 4 };
  const statLabel = { color: "#475569" };

  const cardBackdrop = {
    position: "absolute",
    inset: 0,
    borderRadius: 24,
    background: "linear-gradient(135deg, rgba(99,102,241,0.5), rgba(168,85,247,0.5))",
    opacity: 0.15,
    filter: "blur(40px)",
  };

  const handleTabChange = (e, newValue) => setTab(newValue);

  const featureCardStyle = {
    border: 0,
    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
    transition: "all 0.3s ease",
    cursor: "pointer",
    borderRadius: 3
  };

  const iconBoxStyle = (bgColor) => ({
    width: 56,
    height: 56,
    background: bgColor,
    borderRadius: 16,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  });

  return (
    <div style={pageContainer}>
      <main style={mainContent}>
        {/* Logo Section */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 48 }}>            
          <img 
            src="/hirelens.png" 
            alt="Hirelens Logo" 
            style={{
              height: '70px',
              width: 'auto',
              filter: 'none',
              transition: 'all 0.3s ease'
            }}
          />
          <div style={dividerStyle}></div>
          <img 
            src="/codework.png" 
            alt="Codework Logo" 
            style={{
              height: '35px',
              width: 'auto',
              marginLeft: '12px',
              marginRight: '12px',
              filter: 'none',
              transition: 'all 0.3s ease'
            }}
          />
        </div>

        {/* Hero Section */}
        <div style={gridStyleLg}>
          {/* Left Column */}
          <div>
            <div style={badge}>
              <span style={{ width: 8, height: 8, background: "#4f46e5", borderRadius: 9999 }} />
              <span>Live Platform</span>
            </div>
            <h1 style={h1Style}>Streamline Your Interview Process</h1>
            <p style={subtitle}>
              Conduct technical assessments, coding challenges, and interviews seamlessly. A comprehensive
              platform built for modern hiring teams and candidates.
            </p>

            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 32 }}>
              <Button
                variant="contained"
                color="primary"
                size="large"
                component={Link}
                to="/register"
                sx={{ background: "#4f46e5", '&:hover': { background: "#4338ca" } }}
              >
                Get Started
              </Button>
              <Button
                variant="outlined"
                size="large"
                component={Link}
                to="/login"
              >
                Sign In
              </Button>
            </div>

            <div style={statsGrid}>
              <div>
                <div style={statNum}>100%</div>
                <div style={statLabel}>Monitored</div>
              </div>
              <div>
                <div style={statNum}>Real-Time</div>
                <div style={statLabel}>Detection</div>
              </div>
              <div>
                <div style={statNum}>Auto</div>
                <div style={statLabel}>Flagging</div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ position: "relative" }}>
            <div style={cardBackdrop} />
            <Card elevation={12} sx={{ position: "relative", backgroundColor: "rgba(255,255,255,0.85)", backdropFilter: "blur(8px)", borderRadius: 3 }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}>
                  <Tabs 
                    value={tab} 
                    onChange={handleTabChange} 
                    aria-label="Candidate/Interviewer tabs"
                    sx={{
                      '& .MuiTabs-indicator': {
                        backgroundColor: '#4f46e5',
                      },
                      '& .Mui-selected': {
                        color: '#4f46e5 !important',
                        backgroundColor: 'transparent !important',
                      },
                      '& .MuiTab-root': {
                        backgroundColor: 'transparent',
                      }
                    }}>
                    <Tab label="Candidate" />
                    <Tab label="Interviewer" />
                  </Tabs>
                </Box>

                {tab === 0 && (
                  <Box>
                    <div style={{ aspectRatio: "16 / 9", borderRadius: 16, overflow: "hidden", background: "linear-gradient(135deg,#e0e7ff,#f5d0fe)", marginBottom: 24 }}>
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=900&q=80"
                        alt="Candidate workspace"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center 25%'
                        }}
                      />
                    </div>
                    <Typography variant="h6" sx={{ color: "#0f172a", mb: 1 }}>For Candidates</Typography>
                    <Box sx={{ display: "grid", gap: 1.5 }}>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <LockIcon sx={{ color: "#4f46e5", mt: 0.5 }} />
                        <Typography sx={{ color: "#475569" }}>Join exam using secure exam code</Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <VideoCallIcon sx={{ color: "#4f46e5", mt: 0.5 }} />
                        <Typography sx={{ color: "#475569" }}>Camera must remain on during entire exam</Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <ShieldIcon sx={{ color: "#4f46e5", mt: 0.5 }} />
                        <Typography sx={{ color: "#475569" }}>Fair and transparent monitoring process</Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <EmailIcon sx={{ color: "#4f46e5", mt: 0.5 }} />
                        <Typography sx={{ color: "#475569" }}>Receive exam codes via email</Typography>
                      </Box>
                    </Box>
                  </Box>
                )}

                {tab === 1 && (
                  <Box>
                    <div style={{ aspectRatio: "16 / 9", borderRadius: 16, overflow: "hidden", background: "linear-gradient(135deg,#dcfce7,#e0e7ff)", marginBottom: 24 }}>
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=900&q=80"
                        alt="Interviewer workspace"
                      />
                    </div>
                    <Typography variant="h6" sx={{ color: "#0f172a", mb: 1 }}>For Interviewers</Typography>
                    <Box sx={{ display: "grid", gap: 1.5 }}>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <AssignmentTurnedInIcon sx={{ color: "#16a34a", mt: 0.5 }} />
                        <Typography sx={{ color: "#475569" }}>Create and schedule exams with unique codes</Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <BarChartIcon sx={{ color: "#0ea5e9", mt: 0.5 }} />
                        <Typography sx={{ color: "#475569" }}>Monitor candidate activity in real-time</Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <WarningAmberIcon sx={{ color: "#ecf755ff", mt: 0.5 }} />
                        <Typography sx={{ color: "#475569" }}>View flagged activities and malpractice logs</Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <EmailIcon sx={{ color: "#a855f7", mt: 0.5 }} />
                        <Typography sx={{ color: "#475569" }}>Automated email notifications to candidates</Typography>
                      </Box>
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Core Features Section */}
        <div style={{ textAlign: "center", marginBottom: 50 , marginTop: 70}}>
          <Typography variant="h3" sx={{ color: "#0f172a", fontWeight: 700, mb: 2 }}>
            Core Features
          </Typography>
          <Typography sx={{ color: "#475569", maxWidth: 672, margin: "0 auto", fontSize: "1.125rem" }}>
            Comprehensive proctoring tools to ensure exam integrity and prevent cheating
          </Typography>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 24, marginBottom: 80 , marginLeft: 50, marginRight: 50}}>
          <Card sx={featureCardStyle}>
            <CardContent sx={{ p: 3 }}>
              <div style={iconBoxStyle("linear-gradient(135deg, #6366f1, #4f46e5)")}> 
                <AssignmentIcon sx={{ fontSize: 28, color: "white" }} />
              </div>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Online Exam Creation
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                HR can create and manage exams with automated notifications and unique exam codes for secure access
              </Typography>
            </CardContent>
          </Card>

          <Card sx={featureCardStyle}>
            <CardContent sx={{ p: 3 }}>
              <div style={iconBoxStyle("linear-gradient(135deg, #a855f7, #9333ea)")}>
                <VideocamIcon sx={{ fontSize: 28, color: "white" }} />
              </div>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Camera-Based Monitoring
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                Continuous video monitoring ensures candidate visibility throughout the exam duration
              </Typography>
            </CardContent>
          </Card>

          <Card sx={featureCardStyle}>
            <CardContent sx={{ p: 3 }}>
              <div style={iconBoxStyle("linear-gradient(135deg, #ef4444, #dc2626)")}>
                <WarningIcon sx={{ fontSize: 28, color: "white" }} />
              </div>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Malpractice Detection
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                Automatically flags or blocks candidates for face not visible, tab switching, or multiple faces detected
              </Typography>
            </CardContent>
          </Card>

          <Card sx={featureCardStyle}>
            <CardContent sx={{ p: 3 }}>
              <div style={iconBoxStyle("linear-gradient(135deg, #22c55e, #16a34a)")}>
                <TimelineIcon sx={{ fontSize: 28, color: "white" }} />
              </div>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Real-Time Logging
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                Tracks tab changes, key presses, and behavior events with detailed timestamps for complete audit trails
              </Typography>
            </CardContent>
          </Card>

          <Card sx={featureCardStyle}>
            <CardContent sx={{ p: 3 }}>
              <div style={iconBoxStyle("linear-gradient(135deg, #3b82f6, #2563eb)")}>
                <LockIcon sx={{ fontSize: 28, color: "white" }} />
              </div>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Secure Access via Exam Code
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                Each exam has a unique code ensuring only authorized candidates can access the assessment
              </Typography>
            </CardContent>
          </Card>

          <Card sx={featureCardStyle}>
            <CardContent sx={{ p: 3 }}>
              <div style={iconBoxStyle("linear-gradient(135deg, #f97316, #ea580c)")}>
                <VisibilityIcon sx={{ fontSize: 28, color: "white" }} />
              </div>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Activity Reports
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                HR can view comprehensive logs for all exams and identify flagged candidates with detailed reports
              </Typography>
            </CardContent>
          </Card>
        </div>

        {/* How It Works Section */}
        <div style={{ 
          background: "rgba(255,255,255,0.6)", 
          backdropFilter: "blur(8px)", 
          borderRadius: 24, 
          padding: "48px 40px",
          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
          marginLeft: 50, marginRight: 50
        }}>
          <Typography variant="h3" sx={{ color: "#0f172a", fontWeight: 700, mb: 6, textAlign: "center" }}>
            How It Works
          </Typography>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 32 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 48,
                height: 48,
                background: "#4f46e5",
                color: "white",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                fontSize: "1.25rem",
                fontWeight: 700
              }}>
                1
              </div>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1, fontWeight: 600 }}>
                Exam Creation
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                HR creates exam and receives unique code. Notifications sent to both HR and candidate
              </Typography>
            </div>

            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 48,
                height: 48,
                background: "#4f46e5",
                color: "white",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                fontSize: "1.25rem",
                fontWeight: 700
              }}>
                2
              </div>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1, fontWeight: 600 }}>
                Exam Participation
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                Candidate logs in using exam code and begins test with camera validation
              </Typography>
            </div>

            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 48,
                height: 48,
                background: "#4f46e5",
                color: "white",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                fontSize: "1.25rem",
                fontWeight: 700
              }}>
                3
              </div>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1, fontWeight: 600 }}>
                Monitoring & Detection
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                System detects malpractice and logs all activity in real-time
              </Typography>
            </div>

            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 48,
                height: 48,
                background: "#4f46e5",
                color: "white",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                fontSize: "1.25rem",
                fontWeight: 700
              }}>
                4
              </div>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1, fontWeight: 600 }}>
                Result & Reporting
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                HR reviews logs and identifies flagged candidates with detailed reports
              </Typography>
            </div>
          </div>
        </div>
      </main>
      {/* Footer */}
      <Box
        component="footer"
        sx={{
          backgroundColor: "#ffffff",
          borderTop: "1px solid #e2e8f0",
          mt: { xs: 8, md: 10 },
        }}
      >
        <Box
          sx={{
            maxWidth: "1280px",
            mx: "auto",
            px: { xs: 3, md: 6 },
            py: { xs: 4, md: 5 },
            display: "flex",
            alignItems: "center",
            justifyContent: "center", // Center horizontally
            textAlign: "center", // Center text in small screens
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography sx={{ color: "#64748b" }}>
              &copy; 2025 HireLens — Secure Proctoring Platform
            </Typography>
          </Box>
        </Box>
      </Box>
    </div>
  );
};

export default Landing;