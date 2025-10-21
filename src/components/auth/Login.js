import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { loginUser } from "../../actions/authActions";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auth = useSelector(state => state.auth);
  const errors = useSelector(state => state.errors);

  const [localErrors, setLocalErrors] = useState({});
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    errors: {}
  });

  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (auth.isAuthenticated) {
      navigate("/dashboard");
    }
  }, [auth.isAuthenticated, navigate]);

  useEffect(() => {
    if (errors) {
      setFormData(prev => ({
        ...prev,
        errors: errors
      }));
      setLocalErrors({});
    }
  }, [errors]);

  const validateField = (name, value) => {
    let error = "";
    
    switch (name) {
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
        }
        break;
      
      default:
        break;
    }
    
    return error;
  };

  const validateAllFields = () => {
    const newErrors = {};
    
    const fieldsToValidate = ['email', 'password'];
    
    fieldsToValidate.forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
      }
    });
    
    setLocalErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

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

      /* Hide Edge's built-in password reveal button */
      input[type="password"]::-ms-reveal {
        display: none !important;
      }

      /* Hide Edge's built-in clear button as well */
      input[type="text"]::-ms-clear,
      input[type="password"]::-ms-clear {
        display: none !important;
      }
      
      .login-container-pseudo::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(circle at 20% 80%, #06b6d4 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, #6366f1 0%, transparent 50%);
        opacity: 0.12;
        z-index: 1;
      }
      
      .login-container-pseudo::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-image: 
          linear-gradient(rgba(6, 182, 212, 0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(99, 102, 241, 0.04) 1px, transparent 1px);
        background-size: 50px 50px;
        z-index: 1;
      }
      
      .login-card-pseudo::after {
        content: 'CODEWORK';
        position: absolute;
        bottom: 15px;
        right: 20px;
        font-size: 10px;
        color: #cccccc;
        font-weight: 600;
        letter-spacing: 2px;
        font-family: monospace;
      }
      
      .login-button-pseudo::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(6, 182, 212, 0.35), transparent);
        transition: left 0.5s;
      }
      
      .login-button-pseudo:hover::before {
        left: 100%;
      }
      
      .login-button-pseudo:hover {
        transform: translateY(-1px);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
      }
      
      .login-button-pseudo:active {
        transform: translateY(0);
      }
      
      .back-link-hover:hover {
        color: #06b6d4;
      }
      
      .register-link-hover:hover {
        color: #06b6d4;
        text-decoration: underline;
      }
      
      .input-field-focus:focus {
        border-color: #06b6d4;
        background: #ffffff;
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(6, 182, 212, 0.25);
      }

      .password-toggle-btn {
        background: none;
        border: none;
        cursor: pointer;
        padding: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #666666;
        transition: color 0.3s ease;
      }

      .password-toggle-btn:hover {
        color: #06b6d4;
      }

      .password-input-container {
        position: relative;
        display: flex;
        align-items: center;
      }

      .password-input-field {
        padding-right: 45px !important;
      }

      .eye-icon {
        position: absolute;
        right: 12px;
        z-index: 10;
      }
      
      @media (max-width: 768px) {
        .responsive-container {
          padding: 10px !important;
        }
        
        .responsive-card {
          padding: 30px 20px !important;
        }
        
        .responsive-title {
          font-size: 2rem !important;
        }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  const onChange = (e) => {
    const { id } = e.target;
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
    if (localErrors[id]) {
      setLocalErrors(prev => ({
        ...prev,
        [id]: ""
      }));
    }
    if (formData.errors[id] || formData.errors.emailnotfound || formData.errors.passwordincorrect) {
      setFormData(prev => ({
        ...prev,
        errors: {
          ...prev.errors,
          [id]: "",
          emailnotfound: "",
          passwordincorrect: ""
        }
      }));
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (auth.loading) return;
    if (!validateAllFields()) {
      return;
    }
    const userData = {
      email: formData.email,
      password: formData.password
    };
    dispatch(loginUser(userData));
  };

  const getFieldError = (fieldName) => {
    if (fieldName === 'email') {
      return formData.errors.email || formData.errors.emailnotfound || localErrors.email || "";
    }
    if (fieldName === 'password') {
      return formData.errors.password || formData.errors.passwordincorrect || localErrors.password || "";
    }
    return "";
  };

  return (
    <div 
      className="login-container-pseudo responsive-container" 
      style={{
        background: 'linear-gradient(135deg, #0b1020 0%, #0e1a2b 45%, #0a1420 100%)',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        position: 'relative',
        boxSizing: 'border-box'
      }}
    >
      <div 
        className="responsive-card login-card-pseudo" 
        style={{
          background: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(24px)',
          borderRadius: '20px',
          padding: '40px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.12)',
          border: '1px solid rgba(6, 182, 212, 0.12)',
          width: '100%',
          maxWidth: '450px',
          color: '#1a1a1a',
          position: 'relative',
          zIndex: 2,
          animation: 'slideInUp 0.6s ease-out'
        }}
      >
        <Link 
          to="/" 
          className="back-link-hover" 
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            color: '#9ca3af',
            textDecoration: 'none',
            marginBottom: '20px',
            transition: 'color 0.3s ease',
            fontWeight: '500'
          }}
        >
          <i className="material-icons" style={{marginRight: '8px'}}>keyboard_backspace</i>
          Back to home
        </Link>

        <div style={{textAlign: 'center', marginBottom: '30px'}}>
          <h1 
            className="responsive-title" 
            style={{
              fontSize: '2.6rem',
              fontWeight: '700',
              marginBottom: '10px',
              background: 'linear-gradient(45deg, #0b1020, #0e1a2b, #06b6d4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif'
            }}
          >
            Welcome Back
          </h1>
          <p style={{color: '#666666', fontSize: '1rem', marginBottom: '0', fontWeight: '400'}}>
            Don't have an account? {' '}
            <Link 
              to="/register" 
              className="register-link-hover" 
              style={{
                color: '#666666',
                textDecoration: 'none',
                fontWeight: '500',
                transition: 'color 0.3s ease'
              }}
            >
              Register here
            </Link>
          </p>
        </div>
        
        <form style={{marginTop: '30px'}} noValidate onSubmit={onSubmit} autoComplete="off">
          {/* Hidden input to prevent autofill */}
          <input type="text" name="hidden" autoComplete="off" style={{display: 'none'}} />
          
          <div style={{position: 'relative', marginBottom: '25px'}}>
            <input
              onChange={onChange}
              value={formData.email}
              id="email"
              type="email"
              name="fakeusernameremembered"
              placeholder="Enter your email"
              className="input-field-focus"
              autoComplete="off"
              style={{
                width: '100%',
                paddingLeft: '15px',
                height: '50px',
                background: getFieldError('email') ? 'rgba(255, 71, 87, 0.05)' : '#f8f9fa',
                border: `2px solid ${getFieldError('email') ? '#ff4757' : '#e9ecef'}`,
                borderRadius: '12px',
                color: '#1a1a1a',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none',
                fontFamily: 'Roboto, sans-serif',
                boxSizing: 'border-box'
              }}
            />
            {getFieldError('email') && (
              <span style={{color: '#ff4757', fontSize: '14px', marginTop: '5px', display: 'block'}}>
                {getFieldError('email')}
              </span>
            )}
          </div>
          
          <div style={{position: 'relative', marginBottom: '25px'}}>
            <div className="password-input-container">
              <input
                onChange={onChange}
                value={formData.password}
                id="password"
                type={showPassword ? "text" : "password"}
                name="fakepasswordremembered"
                placeholder="Enter your password"
                className="input-field-focus password-input-field"
                autoComplete="new-password"
                style={{
                  width: '100%',
                  paddingLeft: '15px',
                  height: '50px',
                  background: getFieldError('password') ? 'rgba(255, 71, 87, 0.05)' : '#f8f9fa',
                  border: `2px solid ${getFieldError('password') ? '#ff4757' : '#e9ecef'}`,
                  borderRadius: '12px',
                  color: '#1a1a1a',
                  fontSize: '16px',
                  transition: 'all 0.3s ease',
                  outline: 'none',
                  fontFamily: 'Roboto, sans-serif',
                  boxSizing: 'border-box'
                }}
              />
              <button
                type="button"
                className="password-toggle-btn eye-icon"
                onClick={togglePasswordVisibility}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#666666',
                  transition: 'color 0.3s ease',
                  position: 'absolute',
                  right: '12px',
                  zIndex: 10
                }}
              >
                <i className="material-icons" style={{fontSize: '20px'}}>
                  {showPassword ? 'visibility_off' : 'visibility'}
                </i>
              </button>
            </div>
            {getFieldError('password') && (
              <span style={{color: '#ff4757', fontSize: '14px', marginTop: '5px', display: 'block'}}>
                {getFieldError('password')}
              </span>
            )}
          </div>
          
          <button
            type="submit"
            className="login-button-pseudo"
            disabled={auth.loading}
            style={{
              width: '100%',
              padding: '15px',
              background: 'linear-gradient(90deg, #06b6d4, #00d4aa)',
              border: 'none',
              borderRadius: '12px',
              color: '#0b1020',
              fontSize: '15px',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              marginTop: '20px',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              position: 'relative',
              overflow: 'hidden',
              opacity: auth.loading ? 0.8 : 1
            }}
          >
            {auth.loading ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <img
                  src="/icons/loading-circle.svg"
                  alt="Loading"
                  style={{ width: 20, height: 20, marginRight: 8 }}
                />
                Logging in...
              </span>
            ) : (
              'Login'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
