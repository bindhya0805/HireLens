import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { registerUser } from "../../actions/authActions";

function Register({ registerUser, auth, errors }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password2: "",
    userType: false,
    errors: {}
  });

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
      
      .register-container-pseudo::before {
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
      
      .register-container-pseudo::after {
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
      
      .register-button-pseudo::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(0, 212, 170, 0.3), transparent);
        transition: left 0.5s;
      }
      
      .register-button-pseudo:hover::before {
        left: 100%;
      }
      
      .register-button-pseudo:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        background: linear-gradient(45deg, #2d2d2d, #000000) !important;
      }
      
      .register-button-pseudo:active {
        transform: translateY(0);
      }
      
      .back-link-hover:hover {
        color: #00d4aa;
      }
      
      .login-link-hover:hover {
        color: #00d4aa;
        text-decoration: underline;
      }
      
      .input-field-focus:focus {
        border-color: #00d4aa;
        background: #ffffff;
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0, 212, 170, 0.15);
      }
      
      .register-switch input[type="checkbox"]:checked + .register-lever {
        background-color: #00d4aa;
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
    registerUser(newUser, navigate);
  };

  return (
    <div 
      className="register-container-pseudo responsive-container" 
      style={{
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #000000 100%)',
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
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '40px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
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
            color: '#666666',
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
        
        <form style={{marginTop: '30px'}} noValidate onSubmit={onSubmit}>
          <div style={{position: 'relative', marginBottom: '25px'}}>
            <input
              onChange={onChange}
              value={formData.name}
              id="name"
              type="text"
              placeholder="Enter your full name"
              className="input-field-focus"
              style={{
                width: '100%',
                paddingLeft: '15px',
                background: formData.errors.name ? 'rgba(255, 71, 87, 0.05)' : '#f8f9fa',
                border: `2px solid ${formData.errors.name ? '#ff4757' : '#e9ecef'}`,
                borderRadius: '12px',
                color: '#1a1a1a',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none',
                fontFamily: 'Roboto, sans-serif'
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
              placeholder="Enter your email"
              className="input-field-focus"
              style={{
                width: '100%',
                paddingLeft: '15px',
                background: formData.errors.email ? 'rgba(255, 71, 87, 0.05)' : '#f8f9fa',
                border: `2px solid ${formData.errors.email ? '#ff4757' : '#e9ecef'}`,
                borderRadius: '12px',
                color: '#1a1a1a',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none',
                fontFamily: 'Roboto, sans-serif'
              }}
            />
            {formData.errors.email && (
              <span style={{color: '#ff4757', fontSize: '14px', marginTop: '5px', display: 'block'}}>
                {formData.errors.email}
              </span>
            )}
          </div>
          
          <div style={{position: 'relative', marginBottom: '25px'}}>
            <input
              onChange={onChange}
              value={formData.password}
              id="password"
              type="password"
              placeholder="Enter your password"
              className="input-field-focus"
              style={{
                width: '100%',
                paddingLeft: '15px',
                background: formData.errors.password ? 'rgba(255, 71, 87, 0.05)' : '#f8f9fa',
                border: `2px solid ${formData.errors.password ? '#ff4757' : '#e9ecef'}`,
                borderRadius: '12px',
                color: '#1a1a1a',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none',
                fontFamily: 'Roboto, sans-serif'
              }}
            />
            {formData.errors.password && (
              <span style={{color: '#ff4757', fontSize: '14px', marginTop: '5px', display: 'block'}}>
                {formData.errors.password}
              </span>
            )}
          </div>

          <div style={{position: 'relative', marginBottom: '25px'}}>
            <input
              onChange={onChange}
              value={formData.password2}
              id="password2"
              type="password"
              placeholder="Confirm your password"
              className="input-field-focus"
              style={{
                width: '100%',
                paddingLeft: '15px',
                background: formData.errors.password2 ? 'rgba(255, 71, 87, 0.05)' : '#f8f9fa',
                border: `2px solid ${formData.errors.password2 ? '#ff4757' : '#e9ecef'}`,
                borderRadius: '12px',
                color: '#1a1a1a',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                outline: 'none',
                fontFamily: 'Roboto, sans-serif'
              }}
            />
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
              background: 'linear-gradient(45deg, #000000, #2d2d2d)',
              border: 'none',
              borderRadius: '12px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              // marginTop: '20px',
              textTransform: 'uppercase',
              letterSpacing: '1px',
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
}

Register.propTypes = {
  registerUser: PropTypes.func.isRequired,
  auth: PropTypes.object.isRequired,
  errors: PropTypes.object.isRequired
};

const mapStateToProps = state => ({
  auth: state.auth,
  errors: state.errors
});

export default connect(
  mapStateToProps,
  { registerUser }
)(Register);
