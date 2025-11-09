import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useState } from "react";
import { ImageWithFallback } from "../../utils/ImageWithFallback";
import {
  Button,
  Card,
  CardContent,
  Tabs,
  Tab,
  Box,
  Typography,
  Divider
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

  const handleTabChange = (e, newValue) => setTab(newValue);

  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)",
        position: "relative",
      }}
    >
      <Box
        component="main"
        sx={{
          margin: "0 auto",
          padding: 3,
        }}
      >
        {/* Logo Section */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box
            component="img"
            src="/hirelens.png"
            alt="Hirelens Logo"
            sx={{
              height: '70px',
              width: 'auto',
              filter: 'none',
              transition: 'all 0.3s ease'
            }}
          />
          <Divider
            orientation="vertical"
            flexItem
            sx={{
              display: 'inline-block',
              backgroundColor: '#cbd5e1',
              width: '1px',
              height: '35px',
              margin: '0px',
              border: 'none',
              my: 'auto'
            }}
          />
          <Box
            component="img"
            src="/codework.png"
            alt="Codework Logo"
            sx={{
              height: '35px',
              width: 'auto',
              marginLeft: '20px',
              marginRight: '12px',
              filter: 'none',
              transition: 'all 0.3s ease'
            }}
          />
        </Box>

        {/* Hero Section */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1.2fr 0.8fr" },
            gap: { xs: 4, lg: "150px" },
            alignItems: "center",
            mx: { xs: 0, lg: "60px" },
          }}
        >
          {/* Left Column */}
          <Box>
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                background: "#e0e7ff",
                color: "#4338ca",
                px: 2,
                py: 1,
                borderRadius: 9999,
                mb: 3,
                fontWeight: 600,
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  background: "#4f46e5",
                  borderRadius: 9999
                }}
              />
              <Typography component="span">Live Platform</Typography>
            </Box>

            <Typography
              variant="h1"
              sx={{
                color: "#0f172a",
                fontSize: "2.75rem",
                fontWeight: 800,
                mb: 3,
                lineHeight: 1.15,
              }}
            >
              Streamline Your Interview Process
            </Typography>

            <Typography
              sx={{
                color: "#475569",
                fontSize: "1.125rem",
                mb: 4,
                lineHeight: 1.75,
              }}
            >
              Conduct technical assessments, coding challenges, and interviews seamlessly. A comprehensive
              platform built for modern hiring teams and candidates.
            </Typography>

            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 4 }}>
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
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: 3,
                mt: 2,
              }}
            >
              <Box>
                <Typography sx={{ color: "#4f46e5", fontWeight: 350, mb: 0.5 }}>
                  100%
                </Typography>
                <Typography sx={{ color: "#475569" }}>Monitored</Typography>
              </Box>
              <Box>
                <Typography sx={{ color: "#4f46e5", fontWeight: 350, mb: 0.5 }}>
                  Real-Time
                </Typography>
                <Typography sx={{ color: "#475569" }}>Detection</Typography>
              </Box>
              <Box>
                <Typography sx={{ color: "#4f46e5", fontWeight: 350, mb: 0.5 }}>
                  Auto
                </Typography>
                <Typography sx={{ color: "#475569" }}>Flagging</Typography>
              </Box>
            </Box>
          </Box>

          {/* Right Column */}
          <Box sx={{ position: "relative" }}>
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                borderRadius: 3,
                background: "linear-gradient(135deg, rgba(99,102,241,0.5), rgba(168,85,247,0.5))",
                opacity: 0.15,
                filter: "blur(40px)",
              }}
            />
            <Card
              elevation={12}
              sx={{
                position: "relative",
                backgroundColor: "rgba(255,255,255,0.85)",
                backdropFilter: "blur(8px)",
                borderRadius: 3
              }}
            >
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
                    }}
                  >
                    <Tab label="Candidate" />
                    <Tab label="Interviewer" />
                  </Tabs>
                </Box>

                {tab === 0 && (
                  <Box>
                    <Box
                      sx={{
                        aspectRatio: "16 / 9",
                        borderRadius: 2,
                        overflow: "hidden",
                        background: "linear-gradient(135deg,#e0e7ff,#f5d0fe)",
                        mb: 3
                      }}
                    >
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
                    </Box>
                    <Typography variant="h6" sx={{ color: "#0f172a", mb: 1 }}>
                      For Candidates
                    </Typography>
                    <Box sx={{ display: "grid", gap: 1.5 }}>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <LockIcon sx={{ color: "#4f46e5" }} />
                        <Typography sx={{ color: "#475569" }}>
                          Join exam using secure exam code
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <VideoCallIcon sx={{ color: "#4f46e5" }} />
                        <Typography sx={{ color: "#475569" }}>
                          Camera must remain on during entire exam
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <ShieldIcon sx={{ color: "#4f46e5" }} />
                        <Typography sx={{ color: "#475569" }}>
                          Fair and transparent monitoring process
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <EmailIcon sx={{ color: "#4f46e5" }} />
                        <Typography sx={{ color: "#475569" }}>
                          Receive exam codes via email
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                )}

                {tab === 1 && (
                  <Box>
                    <Box
                      sx={{
                        aspectRatio: "16 / 9",
                        borderRadius: 2,
                        overflow: "hidden",
                        background: "linear-gradient(135deg,#dcfce7,#e0e7ff)",
                        mb: 3
                      }}
                    >
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=900&q=80"
                        alt="Interviewer workspace"
                      />
                    </Box>
                    <Typography variant="h6" sx={{ color: "#0f172a", mb: 1 }}>
                      For Interviewers
                    </Typography>
                    <Box sx={{ display: "grid", gap: 1.5 }}>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <AssignmentTurnedInIcon sx={{ color: "#16a34a" }} />
                        <Typography sx={{ color: "#475569" }}>
                          Create and schedule exams with unique codes
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <BarChartIcon sx={{ color: "#0ea5e9" }} />
                        <Typography sx={{ color: "#475569" }}>
                          Monitor candidate activity in real-time
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <WarningAmberIcon sx={{ color: "#ecf755ff" }} />
                        <Typography sx={{ color: "#475569" }}>
                          View flagged activities and malpractice logs
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <EmailIcon sx={{ color: "#a855f7" }} />
                        <Typography sx={{ color: "#475569" }}>
                          Automated email notifications to candidates
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Core Features Section */}
        <Box sx={{ textAlign: "center", mb: 6, mt: 9 }}>
          <Typography variant="h3" sx={{ color: "#0f172a", fontWeight: 700, mb: 2 }}>
            Core Features
          </Typography>
          <Typography sx={{ color: "#475569", maxWidth: 672, margin: "0 auto", fontSize: "1.125rem" }}>
            Comprehensive proctoring tools to ensure exam integrity and prevent cheating
          </Typography>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" },
            gap: 3,
            mb: 10,
            mx: { xs: 0, md: 6 }
          }}
        >
          <Card
            sx={{
              border: 0,
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
              transition: "all 0.3s ease",
              cursor: "pointer",
              borderRadius: 3
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  background: "linear-gradient(135deg, #6366f1, #4f46e5)",
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                }}
              >
                <AssignmentIcon sx={{ fontSize: 28, color: "white" }} />
              </Box>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Online Exam Creation
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                HR can create and manage exams with automated notifications and unique exam codes for secure access
              </Typography>
            </CardContent>
          </Card>

          <Card
            sx={{
              border: 0,
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
              transition: "all 0.3s ease",
              cursor: "pointer",
              borderRadius: 3
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  background: "linear-gradient(135deg, #a855f7, #9333ea)",
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                }}
              >
                <VideocamIcon sx={{ fontSize: 28, color: "white" }} />
              </Box>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Camera-Based Monitoring
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                Continuous video monitoring ensures candidate visibility throughout the exam duration
              </Typography>
            </CardContent>
          </Card>

          <Card
            sx={{
              border: 0,
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
              transition: "all 0.3s ease",
              cursor: "pointer",
              borderRadius: 3
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  background: "linear-gradient(135deg, #ef4444, #dc2626)",
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                }}
              >
                <WarningIcon sx={{ fontSize: 28, color: "white" }} />
              </Box>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Malpractice Detection
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                Automatically flags or blocks candidates for face not visible, tab switching, or multiple faces detected
              </Typography>
            </CardContent>
          </Card>

          <Card
            sx={{
              border: 0,
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
              transition: "all 0.3s ease",
              cursor: "pointer",
              borderRadius: 3
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  background: "linear-gradient(135deg, #22c55e, #16a34a)",
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                }}
              >
                <TimelineIcon sx={{ fontSize: 28, color: "white" }} />
              </Box>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Real-Time Logging
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                Tracks tab changes, key presses, and behavior events with detailed timestamps for complete audit trails
              </Typography>
            </CardContent>
          </Card>

          <Card
            sx={{
              border: 0,
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
              transition: "all 0.3s ease",
              cursor: "pointer",
              borderRadius: 3
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  background: "linear-gradient(135deg, #3b82f6, #2563eb)",
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                }}
              >
                <LockIcon sx={{ fontSize: 28, color: "white" }} />
              </Box>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Secure Access via Exam Code
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                Each exam has a unique code ensuring only authorized candidates can access the assessment
              </Typography>
            </CardContent>
          </Card>

          <Card
            sx={{
              border: 0,
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
              transition: "all 0.3s ease",
              cursor: "pointer",
              borderRadius: 3
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  background: "linear-gradient(135deg, #f97316, #ea580c)",
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                }}
              >
                <VisibilityIcon sx={{ fontSize: 28, color: "white" }} />
              </Box>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1.5, fontWeight: 600 }}>
                Activity Reports
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                HR can view comprehensive logs for all exams and identify flagged candidates with detailed reports
              </Typography>
            </CardContent>
          </Card>
        </Box>

        {/* How It Works Section */}
        <Box
          sx={{
            background: "rgba(255,255,255,0.6)",
            backdropFilter: "blur(8px)",
            borderRadius: 3,
            p: { xs: 4, md: 6 },
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
            mx: { xs: 0, md: 6 }
          }}
        >
          <Typography variant="h3" sx={{ color: "#0f172a", fontWeight: 700, mb: 6, textAlign: "center" }}>
            How It Works
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(auto-fit, minmax(240px, 1fr))" },
              gap: 4
            }}
          >
            <Box sx={{ textAlign: "center" }}>
              <Box
                sx={{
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
                }}
              >
                1
              </Box>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1, fontWeight: 600 }}>
                Exam Creation
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                HR creates exam and receives unique code. Notifications sent to both HR and candidate
              </Typography>
            </Box>

            <Box sx={{ textAlign: "center" }}>
              <Box
                sx={{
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
                }}
              >
                2
              </Box>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1, fontWeight: 600 }}>
                Exam Participation
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                Candidate logs in using exam code and begins test with camera validation
              </Typography>
            </Box>

            <Box sx={{ textAlign: "center" }}>
              <Box
                sx={{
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
                }}
              >
                3
              </Box>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1, fontWeight: 600 }}>
                Monitoring & Detection
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                System detects malpractice and logs all activity in real-time
              </Typography>
            </Box>

            <Box sx={{ textAlign: "center" }}>
              <Box
                sx={{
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
                }}
              >
                4
              </Box>
              <Typography variant="h6" sx={{ color: "#0f172a", mb: 1, fontWeight: 600 }}>
                Result & Reporting
              </Typography>
              <Typography sx={{ color: "#475569", lineHeight: 1.6 }}>
                HR reviews logs and identifies flagged candidates with detailed reports
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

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
            py: { xs: 4, md: 2 },
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <Typography sx={{ color: "#64748b" }}>
            &copy; 2025 HireLens — Secure Proctoring Platform
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Landing;
