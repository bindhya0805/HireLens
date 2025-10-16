import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { registerUser } from "../../actions/authActions";

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auth = useSelector(state => state.auth);
  const errors = useSelector(state => state.errors);
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password2: "",
    userType: false,
    errors: {}
  });

  // Password visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);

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
    }
  }, [errors]);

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
      
      .register-container-pseudo::before {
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
      
      .register-container-pseudo::after {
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
      
      .register-button-pseudo::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(6, 182, 212, 0.35), transparent);
        transition: left 0.5s;
      }
      
      .register-button-pseudo:hover::before {
        left: 100%;
      }
      
      .register-button-pseudo:hover {
        transform: translateY(-1px);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
      }
      
      .register-button-pseudo:active {
        transform: translateY(0);
      }
      
      .back-link-hover:hover {
        color: #06b6d4;
      }
      
      .login-link-hover:hover {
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
      
      .register-switch input[type="checkbox"]:checked + .register-lever {
        background-color: #06b6d4;
      }
      
      .register-switch input[type="checkbox"]:checked + .register-lever:after {
        background-color: #ffffff;
      }
      
      .register-lever {
        background-color: #e9ecef;
        border-radius: 15px;
        height: 15px;
        position: relative;
        width: 36px;
        transition: background 0.3s ease;
        margin-left: 8px;
        vertical-align: middle;
        cursor: pointer;
      }
      
      .register-lever:after {
        background-color: #ffffff;
        border-radius: 21px;
        content: "";
        display: inline-block;
        height: 21px;
        left: -3px;
        position: absolute;
        top: -3px;
        transition: left 0.3s ease, background 0.3s ease;
        width: 21px;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
      }
      
      .register-switch input[type="checkbox"]:checked + .register-lever:after {
        left: 18px;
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
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const togglePassword2Visibility = () => {
    setShowPassword2(!showPassword2);
  };

  // const onToggle = (e) => {
  //   setFormData({
  //     ...formData,
  //     [e.target.id]: !formData.userType
  //   });
  // };

  const onSubmit = (e) => {
    e.preventDefault();
    if (auth.loading) return; // prevent double submit while loading
    const newUser = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      password2: formData.password2,
      userType: formData.userType,
    };
    dispatch(registerUser(newUser, navigate));
  };

  return (
    <div 
      className="register-container-pseudo responsive-container" 
      style={{
        background: 'linear-gradient(135deg, #0b1020 0%, #0e1a2b 45%, #0a1420 100%)',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: '50px',
        position: 'relative',
        boxSizing: 'border-box'
      }}
    >
      <div 
        className="register-card-pseudo responsive-card" 
        style={{
          background: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(24px)',
          borderRadius: '20px',
          padding: '40px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.12)',
          border: '1px solid rgba(6, 182, 212, 0.12)',
          width: '100%',
          maxWidth: '500px',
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
            Create Account
          </h1>
          <p style={{color: '#666666', fontSize: '1rem', marginBottom: '0', fontWeight: '400'}}>
            Already have an account? {' '}
            <Link 
              to="/login" 
              className="login-link-hover" 
              style={{
                color: '#666666',
                textDecoration: 'none',
                fontWeight: '500',
                transition: 'color 0.3s ease'
              }}
            >
              Log in
            </Link>
          </p>
        </div>
        
        <form style={{marginTop: '30px'}} noValidate onSubmit={onSubmit} autoComplete="off">
          {/* Hidden input to prevent autofill */}
          <input type="text" name="hidden" autoComplete="off" style={{display: 'none'}} />
          
          <div style={{position: 'relative', marginBottom: '25px'}}>
            <input
              onChange={onChange}
              value={formData.name}
              id="name"
              type="text"
              name="fakenameremembered"
              placeholder="Enter your full name"
              className="input-field-focus"
              autoComplete="off"
              style={{
                width: '100%',
                paddingLeft: '15px',
                height: '50px',
                background: formData.errors.name ? 'rgba(255, 71, 87, 0.05)' : '#f8f9fa',
                border: `2px solid ${formData.errors.name ? '#ff4757' : '#e9ecef'}`,
                borderRadius: '12px',
                color: '#1a1a1a',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none',
                fontFamily: 'Roboto, sans-serif',
                boxSizing: 'border-box'
              }}
            />
            {formData.errors.name && (
              <span style={{color: '#ff4757', fontSize: '14px', marginTop: '5px', display: 'block'}}>
                {formData.errors.name}
              </span>
            )}
          </div>

          <div style={{position: 'relative', marginBottom: '25px'}}>
            <input
              onChange={onChange}
              value={formData.email}
              id="email"
              type="email"
              name="fakeemailremembered"
              placeholder="Enter your email"
              className="input-field-focus"
              autoComplete="off"
              style={{
                width: '100%',
                paddingLeft: '15px',
                height: '50px',
                background: formData.errors.email ? 'rgba(255, 71, 87, 0.05)' : '#f8f9fa',
                border: `2px solid ${formData.errors.email ? '#ff4757' : '#e9ecef'}`,
                borderRadius: '12px',
                color: '#1a1a1a',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none',
                fontFamily: 'Roboto, sans-serif',
                boxSizing: 'border-box'
              }}
            />
            {formData.errors.email && (
              <span style={{color: '#ff4757', fontSize: '14px', marginTop: '5px', display: 'block'}}>
                {formData.errors.email}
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
                  background: formData.errors.password ? 'rgba(255, 71, 87, 0.05)' : '#f8f9fa',
                  border: `2px solid ${formData.errors.password ? '#ff4757' : '#e9ecef'}`,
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
            {formData.errors.password && (
              <span style={{color: '#ff4757', fontSize: '14px', marginTop: '5px', display: 'block'}}>
                {formData.errors.password}
              </span>
            )}
          </div>

          <div style={{position: 'relative', marginBottom: '25px'}}>
            <div className="password-input-container">
              <input
                onChange={onChange}
                value={formData.password2}
                id="password2"
                type={showPassword2 ? "text" : "password"}
                name="fakepassword2remembered"
                placeholder="Confirm your password"
                className="input-field-focus password-input-field"
                autoComplete="new-password"
                style={{
                  width: '100%',
                  paddingLeft: '15px',
                  height: '50px',
                  background: formData.errors.password2 ? 'rgba(255, 71, 87, 0.05)' : '#f8f9fa',
                  border: `2px solid ${formData.errors.password2 ? '#ff4757' : '#e9ecef'}`,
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
                onClick={togglePassword2Visibility}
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
                  {showPassword2 ? 'visibility_off' : 'visibility'}
                </i>
              </button>
            </div>
            {formData.errors.password2 && (
              <span style={{color: '#ff4757', fontSize: '14px', marginTop: '5px', display: 'block'}}>
                {formData.errors.password2}
              </span>
            )}
          </div>
          
          {/* <div 
            className="register-switch" 
            style={{
              marginBottom: '30px',
              display: 'flex',
              alignItems: 'center',
              color: '#666666',
              fontSize: '16px'
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              Are you an instructor?
              <input 
                type="checkbox" 
                id="userType" 
                checked={formData.userType} 
                onChange={onToggle}
                style={{
                  opacity: 0,
                  position: 'absolute',
                  pointerEvents: 'none'
                }}
              />
              <span className="register-lever"></span>
            </label>
          </div> */}
          
          <button
            type="submit"
            className="register-button-pseudo"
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
                Signing up...
              </span>
            ) : (
              'Sign Up'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
