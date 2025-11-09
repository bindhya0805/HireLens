import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { registerUser } from "../../actions/authActions";
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);
  const errors = useSelector((state) => state.errors);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password2: "",
    userType: false,
    errors: {},
  });

  const [localErrors, setLocalErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "Create Your Account",
      description:
        "Join HireLens to access secure proctoring tools and streamlined assessments.",
    },
    {
      title: "Integrity By Design",
      description:
        "Real-time monitoring and detailed activity logs keep your assessments fair.",
    },
    {
      title: "Reliable & Secure",
      description:
        "Built with security in mind to ensure trustworthy interview experiences.",
    },
  ];

  useEffect(() => {
    if (auth.isAuthenticated) {
      navigate("/dashboard");
    }
  }, [auth.isAuthenticated, navigate]);

  useEffect(() => {
    if (errors) {
      setFormData((prev) => ({
        ...prev,
        errors: errors,
      }));
      setLocalErrors({});
    }
  }, [errors]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const validateField = (name, value) => {
    let error = "";
    switch (name) {
      case "name":
        if (!value || value.trim() === "") {
          error = "Full name is required";
        } else if (value.trim().length < 2) {
          error = "Name must be at least 2 characters long";
        }
        break;
      case "email":
        if (!value || value.trim() === "") {
          error = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = "Please enter a valid email address";
        }
        break;
      case "password":
        if (!value || value.trim() === "") {
          error = "Password is required";
        } else if (value.length < 6) {
          error = "Password must be at least 6 characters long";
        }
        break;
      case "password2":
        if (!value || value.trim() === "") {
          error = "Please confirm your password";
        } else if (value !== formData.password) {
          error = "Passwords do not match";
        }
        break;
      default:
        break;
    }
    return error;
  };

  const validateAllFields = () => {
    const newErrors = {};
    const fieldsToValidate = ["name", "email", "password", "password2"];
    fieldsToValidate.forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
      }
    });
    setLocalErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onChange = (e) => {
    const { id, value } = e.target;
    setFormData({
      ...formData,
      [id]: value,
    });
    if (localErrors[id]) {
      setLocalErrors((prev) => ({
        ...prev,
        [id]: "",
      }));
    }
    if (formData.errors[id]) {
      setFormData((prev) => ({
        ...prev,
        errors: {
          ...prev.errors,
          [id]: "",
        },
      }));
    }
  };

  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const togglePassword2Visibility = () => setShowPassword2(!showPassword2);

  const onSubmit = (e) => {
    e.preventDefault();
    if (auth.loading) return;
    if (!validateAllFields()) return;
    const newUser = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      password2: formData.password2,
      userType: formData.userType,
    };
    dispatch(registerUser(newUser, navigate));
  };

  const getFieldError = (fieldName) => {
    return formData.errors[fieldName] || localErrors[fieldName] || "";
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Left Panel - Form */}
      <div
        style={{
          flex: "1",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "60px 80px",
          backgroundColor: "#ffffff",
          maxWidth: "600px",
          maxHeight: "700px",
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 130 }}>            
          <img 
            src="/hirelens.png" 
            alt="Hirelens Logo" 
            style={{
              position: 'absolute',
              top: '20px',
              left: '50px',
              height: '90px',
              width: 'auto',
              filter: 'none',
              transition: 'all 0.3s ease'
            }}
          />
        </div>
        {/* Welcome Text */}
        <div style={{ marginBottom: "20px" }}>
          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: "700",
              color: "#1a1a1a",
              marginBottom: "12px",
            }}
          >
            Sign Up
          </h1>
          <p
            style={{
              fontSize: "1rem",
              color: "#666666",
              marginBottom: "0",
            }}
          >
            Kindly fill in the fields below to get started
          </p>
        </div>

        {/* Form */}
        <form noValidate onSubmit={onSubmit} autoComplete="off" style={{ marginBottom: "30px" }}>
          {/* Name Field */}
          <div style={{ marginBottom: "24px" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: "500",
                color: "#374151",
                marginBottom: "5px",
              }}
            >
              Full Name
            </label>
            <input
              onChange={onChange}
              value={formData.name}
              id="name"
              type="text"
              placeholder="Enter your full name"
              autoComplete="off"
              style={{
                width: "100%",
                padding: "14px 16px",
                fontSize: "1rem",
                border: `1px solid ${getFieldError("name") ? "#ef4444" : "#e5e7eb"}`,
                borderRadius: "8px",
                outline: "none",
                transition: "all 0.2s",
                backgroundColor: getFieldError("name") ? "#fef2f2" : "#ffffff",
                boxSizing: "border-box",
              }}
              onFocus={(e) => {
                if (!getFieldError("name")) {
                  e.target.style.borderColor = "#7c3aed";
                  e.target.style.boxShadow = "0 0 0 3px rgba(124, 58, 237, 0.1)";
                }
              }}
              onBlur={(e) => {
                e.target.style.borderColor = getFieldError("name") ? "#ef4444" : "#e5e7eb";
                e.target.style.boxShadow = "none";
              }}
            />
            {getFieldError("name") && (
              <span
                style={{
                  display: "block",
                  fontSize: "0.875rem",
                  color: "#ef4444",
                  marginTop: "6px",
                }}
              >
                {getFieldError("name")}
              </span>
            )}
          </div>

          {/* Email Field */}
          <div style={{ marginBottom: "24px" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: "500",
                color: "#374151",
                marginBottom: "8px",
              }}
            >
              Email Address
            </label>
            <input
              onChange={onChange}
              value={formData.email}
              id="email"
              type="email"
              placeholder="Enter your email"
              autoComplete="off"
              style={{
                width: "100%",
                padding: "14px 16px",
                fontSize: "1rem",
                border: `1px solid ${getFieldError("email") ? "#ef4444" : "#e5e7eb"}`,
                borderRadius: "8px",
                outline: "none",
                transition: "all 0.2s",
                backgroundColor: getFieldError("email") ? "#fef2f2" : "#ffffff",
                boxSizing: "border-box",
              }}
              onFocus={(e) => {
                if (!getFieldError("email")) {
                  e.target.style.borderColor = "#7c3aed";
                  e.target.style.boxShadow = "0 0 0 3px rgba(124, 58, 237, 0.1)";
                }
              }}
              onBlur={(e) => {
                e.target.style.borderColor = getFieldError("email") ? "#ef4444" : "#e5e7eb";
                e.target.style.boxShadow = "none";
              }}
            />
            {getFieldError("email") && (
              <span
                style={{
                  display: "block",
                  fontSize: "0.875rem",
                  color: "#ef4444",
                  marginTop: "6px",
                }}
              >
                {getFieldError("email")}
              </span>
            )}
          </div>

          {/* Password Field */}
          <div style={{ marginBottom: "24px" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: "500",
                color: "#374151",
                marginBottom: "8px",
              }}
            >
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                onChange={onChange}
                value={formData.password}
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="new-password"
                style={{
                  width: "100%",
                  padding: "14px 48px 14px 16px",
                  fontSize: "1rem",
                  border: `1px solid ${getFieldError("password") ? "#ef4444" : "#e5e7eb"}`,
                  borderRadius: "8px",
                  outline: "none",
                  transition: "all 0.2s",
                  backgroundColor: getFieldError("password") ? "#fef2f2" : "#ffffff",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => {
                  if (!getFieldError("password")) {
                    e.target.style.borderColor = "#7c3aed";
                    e.target.style.boxShadow = "0 0 0 3px rgba(124, 58, 237, 0.1)";
                  }
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = getFieldError("password") ? "#ef4444" : "#e5e7eb";
                  e.target.style.boxShadow = "none";
                }}
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "8px",
                  color: "#9ca3af",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.2rem",
                }}
              >
                {showPassword ? <VisibilityIcon />
                : <VisibilityOffIcon/>}
              </button>
            </div>
            {getFieldError("password") && (
              <span
                style={{
                  display: "block",
                  fontSize: "0.875rem",
                  color: "#ef4444",
                  marginTop: "6px",
                }}
              >
                {getFieldError("password")}
              </span>
            )}
          </div>

          {/* Confirm Password Field */}
          <div style={{ marginBottom: "32px" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: "500",
                color: "#374151",
                marginBottom: "8px",
              }}
            >
              Confirm Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                onChange={onChange}
                value={formData.password2}
                id="password2"
                type={showPassword2 ? "text" : "password"}
                placeholder="Confirm your password"
                autoComplete="new-password"
                style={{
                  width: "100%",
                  padding: "14px 48px 14px 16px",
                  fontSize: "1rem",
                  border: `1px solid ${getFieldError("password2") ? "#ef4444" : "#e5e7eb"}`,
                  borderRadius: "8px",
                  outline: "none",
                  transition: "all 0.2s",
                  backgroundColor: getFieldError("password2") ? "#fef2f2" : "#ffffff",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => {
                  if (!getFieldError("password2")) {
                    e.target.style.borderColor = "#7c3aed";
                    e.target.style.boxShadow = "0 0 0 3px rgba(124, 58, 237, 0.1)";
                  }
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = getFieldError("password2") ? "#ef4444" : "#e5e7eb";
                  e.target.style.boxShadow = "none";
                }}
              />
              <button
                type="button"
                onClick={togglePassword2Visibility}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "8px",
                  color: "#9ca3af",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.2rem",
                }}
              >
                {showPassword2 ? 
                <VisibilityIcon />
                : <VisibilityOffIcon/>}
              </button>
            </div>
            {getFieldError("password2") && (
              <span
                style={{
                  display: "block",
                  fontSize: "0.875rem",
                  color: "#ef4444",
                  marginTop: "6px",
                }}
              >
                {getFieldError("password2")}
              </span>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={auth.loading}
            style={{
              width: "100%",
              padding: "14px",
              fontSize: "1rem",
              fontWeight: "600",
              color: "#ffffff",
              backgroundColor: "#7c3aed",
              border: "none",
              borderRadius: "8px",
              cursor: auth.loading ? "not-allowed" : "pointer",
              transition: "all 0.2s",
              opacity: auth.loading ? 0.7 : 1,
            }}
            onMouseEnter={(e) => {
              if (!auth.loading) {
                e.target.style.backgroundColor = "#6d28d9";
                e.target.style.transform = "translateY(-1px)";
                e.target.style.boxShadow = "0 4px 12px rgba(124, 58, 237, 0.3)";
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "#7c3aed";
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "none";
            }}
          >
            {auth.loading ? (
              <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <svg style={{ animation: "spin 1s linear infinite", width: 20, height: 20, marginRight: 8 }} viewBox="0 0 24 24">
                  <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Signing up...
              </span>
            ) : (
              "Sign Up"
            )}
          </button>
          <p
            style={{
              textAlign: "center",
              fontSize: "0.875rem",
              color: "#6b7280",
              paddingTop: 1,
            }}
          >
            Already have an account?{" "}
            <Link
              to="/login"
              style={{ color: "#7c3aed", textDecoration: "none", fontWeight: "600" }}
              onMouseEnter={(e) => (e.target.style.textDecoration = "underline")}
              onMouseLeave={(e) => (e.target.style.textDecoration = "none")}
            >
              Log in
            </Link>
          </p>
        </form>
      </div>

      {/* Right Panel - Carousel */}
      <div style={{
        flex: '1',
        background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '60px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative shapes */}
        <div style={{
          position: 'absolute',
          top: '10%',
          right: '10%',
          width: '300px',
          height: '300px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          filter: 'blur(80px)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '20%',
          left: '15%',
          width: '250px',
          height: '250px',
          background: 'rgba(168, 85, 247, 0.3)',
          borderRadius: '50%',
          filter: 'blur(60px)'
        }} />

        {/* Content */}
        <div style={{
          maxWidth: '500px',
          textAlign: 'center',
          position: 'relative',
          zIndex: 1,
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          padding: '50px',
          borderRadius: '24px',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <h2 style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            color: '#ffffff',
            marginBottom: '24px',
            lineHeight: '1.2'
          }}>
            {slides[currentSlide].title}
          </h2>
          <p style={{
            fontSize: '1.125rem',
            color: 'rgba(255, 255, 255, 0.9)',
            lineHeight: '1.7',
            marginBottom: '40px'
          }}>
            {slides[currentSlide].description}
          </p>

          {/* Navigation dots */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '12px',
            alignItems: 'center'
          }}>
            <button
              onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#ffffff',
                transition: 'all 0.2s',
                fontSize: '1.5rem'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.3)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.2)'}
            >
              ‹
            </button>

            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                style={{
                  width: currentSlide === index ? '32px' : '12px',
                  height: '12px',
                  borderRadius: '6px',
                  border: 'none',
                  background: currentSlide === index ? '#ffffff' : 'rgba(255, 255, 255, 0.4)',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
              />
            ))}

            <button
              onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#ffffff',
                transition: 'all 0.2s',
                fontSize: '1.5rem'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.3)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.2)'}
            >
              ›
            </button>
          </div>
        </div>

        {/* Bottom text */}
        <p style={{
          position: 'absolute',
          bottom: '40px',
          fontSize: '1rem',
          color: 'rgba(255, 255, 255, 0.8)',
          maxWidth: '600px',
          textAlign: 'center'
        }}>
          Conduct technical assessments with real-time proctoring and malpractice detection
        </p>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1024px) {
          div[style*="flex: '1'] :last-child {
            display: none !important;
          }
          div[style*="maxWidth: '600px'"] {
            max-width: 100% !important;
            padding: 40px !important;
          }
        }

        @media (max-width: 640px) {
          div[style*="padding: '60px 80px'"] {
            padding: 30px 24px !important;
          }
          h1[style*="fontSize: '2.5rem'"] {
            font-size: 2rem !important;
          }
          h2[style*="fontSize: '2.5rem'"] {
            font-size: 2rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Register;
