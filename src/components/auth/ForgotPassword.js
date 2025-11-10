import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../actions/axios";
import M from "materialize-css";
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    password: "",
    password2: "",
    errors: {}
  });
  const [localErrors, setLocalErrors] = useState({});

  useEffect(() => {
    setLocalErrors({});
  }, [step]);

  const validateField = (field, value) => {
    switch (field) {
      case 'email': {
        if (!value) return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Enter a valid email';
        return '';
      }
      case 'otp': {
        if (!value) return 'OTP is required';
        if (!/^\d{4,8}$/.test(value)) return 'Enter a valid OTP';
        return '';
      }
      case 'password': {
        if (!value) return 'New password is required';
        if (value.length < 6) return 'Password must be at least 6 characters';
        return '';
      }
      case 'password2': {
        if (!value) return 'Please confirm your password';
        if (value !== formData.password) return 'Passwords do not match';
        return '';
      }
      default:
        return '';
    }
  };

  const validateAllFields = (fields) => {
    const newErrors = {};
    fields.forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });
    setLocalErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
    if (localErrors[id]) {
      setLocalErrors(prev => ({ ...prev, [id]: '' }));
    }
  };

  const getFieldError = (fieldName) => {
    return localErrors[fieldName] || formData.errors[fieldName] || "";
  };

  const requestOtp = async (e) => {
    e.preventDefault();
    if (loading) return;
    const ok = validateAllFields(['email']);
    if (!ok) return;
    try {
      setLoading(true);
      const res = await API.post(`/api/users/forgot-password?email=${formData.email}`);
      if (res.status === 200) {
        M.toast({ html: 'OTP sent to your email', classes: 'rounded cyan darken-2', displayLength: 2500 });
        setStep(2);
      } else {
        const msg = res?.data?.detail || res?.data?.error || 'Failed to send OTP';
        M.toast({ html: `Error: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
      }
    } catch (error) {
      const errData = error.response?.data;
      let msg = 'Failed to send OTP';
      if (typeof errData === 'string') msg = errData;
      else if (errData?.detail) msg = errData.detail;
      else if (errData?.message) msg = errData.message;
      else if (errData?.error) msg = errData.error;
      M.toast({ html: `Error: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    if (loading) return;
    const ok = validateAllFields(['email', 'otp']);
    if (!ok) return;
    try {
      setLoading(true);
      const res = await API.post(`/api/users/verify-otp?email=${formData.email}&otp_code=${formData.otp}`);
      if (res.status === 200) {
        M.toast({ html: 'OTP verified', classes: 'rounded cyan darken-2', displayLength: 2500 });
        setStep(3);
      } else {
        const msg = res?.data?.detail || res?.data?.error || 'Invalid OTP';
        M.toast({ html: `Error: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
      }
    } catch (error) {
      const errData = error.response?.data;
      let msg = 'Invalid OTP';
      if (typeof errData === 'string') msg = errData;
      else if (errData?.detail) msg = errData.detail;
      else if (errData?.message) msg = errData.message;
      else if (errData?.error) msg = errData.error;
      M.toast({ html: `Error: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    if (loading) return;
    const ok = validateAllFields(['password', 'password2']);
    if (!ok) return;
    try {
      setLoading(true);
      const res = await API.post('/api/users/reset-password', {
        email: formData.email,
        password: formData.password
      });
      if (res.status === 200) {
        M.toast({ html: 'Password reset successful. Please log in.', classes: 'rounded cyan darken-2', displayLength: 3000 });
        navigate('/login');
      } else {
        const msg = res?.data?.detail || res?.data?.error || 'Failed to reset password';
        M.toast({ html: `Error: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
      }
    } catch (error) {
      const errData = error.response?.data;
      let msg = 'Failed to reset password';
      if (typeof errData === 'string') msg = errData;
      else if (errData?.detail) msg = errData.detail;
      else if (errData?.message) msg = errData.message;
      else if (errData?.error) msg = errData.error;
      M.toast({ html: `Error: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (resendLoading) return;
    try {
      setResendLoading(true);
      const res = await API.post(`/api/users/forgot-password?email=${formData.email}`);
      if (res.status === 200) {
        M.toast({ html: 'OTP resent', classes: 'rounded cyan darken-2', displayLength: 2500 });
      } else {
        const msg = res?.data?.detail || res?.data?.error || 'Failed to resend OTP';
        M.toast({ html: `Error: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
      }
    } catch (error) {
      const errData = error.response?.data;
      let msg = 'Failed to resend OTP';
      if (typeof errData === 'string') msg = errData;
      else if (errData?.detail) msg = errData.detail;
      else if (errData?.message) msg = errData.message;
      else if (errData?.error) msg = errData.error;
      M.toast({ html: `Error: ${msg}`, classes: 'rounded red darken-2', displayLength: 3500 });
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    }}>
      {/* Left Panel - Form */}
      <div style={{
        flex: '1',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '60px 80px',
        backgroundColor: '#ffffff',
        maxWidth: '600px'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 48 }}>
          <img
            src="/hirelens.png"
            alt="Hirelens Logo"
            style={{
              position: 'absolute',
              top: '20px',
              left: '50px',
              height: '90px',
              width: 'auto'
            }}
          />
        </div>

        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{
            fontSize: '2.2rem',
            fontWeight: '700',
            color: '#1a1a1a',
            marginBottom: '12px',
            lineHeight: '1.2'
          }}>
            Reset your password
          </h1>
          <p style={{ fontSize: '1rem', color: '#666666', marginBottom: 0 }}>
            {step === 1 && 'Enter your email to receive an OTP'}
            {step === 2 && 'Enter the OTP sent to your email'}
            {step === 3 && 'Create a new password'}
          </p>
        </div>

        {/* Form */}
        <form noValidate autoComplete="off" onSubmit={step === 1 ? requestOtp : step === 2 ? verifyOtp : resetPassword}>
          {/* Email */}
          <div style={{ marginBottom: '24px', display: step >= 1 ? 'block' : 'none' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
              Email
            </label>
            <input
              onChange={onChange}
              value={formData.email}
              id="email"
              type="email"
              placeholder="Enter your email"
              autoComplete="off"
              style={{
                width: '100%',
                padding: '14px 16px',
                fontSize: '1rem',
                border: `1px solid ${getFieldError('email') ? '#ef4444' : '#e5e7eb'}`,
                borderRadius: '8px',
                outline: 'none',
                transition: 'all 0.2s',
                backgroundColor: getFieldError('email') ? '#fef2f2' : '#ffffff',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => {
                if (!getFieldError('email')) {
                  e.target.style.borderColor = '#7c3aed';
                  e.target.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.1)';
                }
              }}
              onBlur={(e) => {
                e.target.style.borderColor = getFieldError('email') ? '#ef4444' : '#e5e7eb';
                e.target.style.boxShadow = 'none';
              }}
              disabled={step > 1}
            />
            {getFieldError('email') && (
              <span style={{ display: 'block', fontSize: '0.875rem', color: '#ef4444', marginTop: '6px' }}>
                {getFieldError('email')}
              </span>
            )}
          </div>

          {/* OTP */}
          {step >= 2 && (
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                OTP
              </label>
              <input
                onChange={onChange}
                value={formData.otp}
                id="otp"
                type="text"
                placeholder="Enter the OTP"
                autoComplete="one-time-code"
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  fontSize: '1rem',
                  border: `1px solid ${getFieldError('otp') ? '#ef4444' : '#e5e7eb'}`,
                  borderRadius: '8px',
                  outline: 'none',
                  transition: 'all 0.2s',
                  backgroundColor: getFieldError('otp') ? '#fef2f2' : '#ffffff',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => {
                  if (!getFieldError('otp')) {
                    e.target.style.borderColor = '#7c3aed';
                    e.target.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.1)';
                  }
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = getFieldError('otp') ? '#ef4444' : '#e5e7eb';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {getFieldError('otp') && (
                <span style={{ display: 'block', fontSize: '0.875rem', color: '#ef4444', marginTop: '6px' }}>
                  {getFieldError('otp')}
                </span>
              )}
              <div style={{ marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={resendOtp}
                  disabled={resendLoading}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#7c3aed',
                    cursor: resendLoading ? 'not-allowed' : 'pointer',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center'
                  }}
                >
                  {resendLoading ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                      <svg style={{ animation: 'spin 1s linear infinite', width: 16, height: 16, marginRight: 6 }} viewBox="0 0 24 24">
                        <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                        <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                      </svg>
                      Resending...
                    </span>
                  ) : (
                    'Resend OTP'
                  )}
                </button>
              </div>
            </div>
          )}

          {/* New Password */}
          {step >= 3 && (
            <>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                  New Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    onChange={onChange}
                    value={formData.password}
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    style={{
                      width: '100%',
                      padding: '14px 48px 14px 16px',
                      fontSize: '1rem',
                      border: `1px solid ${getFieldError('password') ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      outline: 'none',
                      transition: 'all 0.2s',
                      backgroundColor: getFieldError('password') ? '#fef2f2' : '#ffffff',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      if (!getFieldError('password')) {
                        e.target.style.borderColor = '#7c3aed';
                        e.target.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.1)';
                      }
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = getFieldError('password') ? '#ef4444' : '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '8px',
                      color: '#9ca3af',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.2rem'
                    }}
                  >
                    {showPassword ? <VisibilityIcon /> : <VisibilityOffIcon />}
                  </button>
                </div>
                {getFieldError('password') && (
                  <span style={{ display: 'block', fontSize: '0.875rem', color: '#ef4444', marginTop: '6px' }}>
                    {getFieldError('password')}
                  </span>
                )}
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                  Confirm New Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    onChange={onChange}
                    value={formData.password2}
                    id="password2"
                    type={showPassword2 ? "text" : "password"}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    style={{
                      width: '100%',
                      padding: '14px 48px 14px 16px',
                      fontSize: '1rem',
                      border: `1px solid ${getFieldError('password2') ? '#ef4444' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      outline: 'none',
                      transition: 'all 0.2s',
                      backgroundColor: getFieldError('password2') ? '#fef2f2' : '#ffffff',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      if (!getFieldError('password2')) {
                        e.target.style.borderColor = '#7c3aed';
                        e.target.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.1)';
                      }
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = getFieldError('password2') ? '#ef4444' : '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword2(!showPassword2)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '8px',
                      color: '#9ca3af',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.2rem'
                    }}
                  >
                    {showPassword2 ? <VisibilityIcon /> : <VisibilityOffIcon />}
                  </button>
                </div>
                {getFieldError('password2') && (
                  <span style={{ display: 'block', fontSize: '0.875rem', color: '#ef4444', marginTop: '6px' }}>
                    {getFieldError('password2')}
                  </span>
                )}
              </div>
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              fontSize: '1rem',
              fontWeight: '600',
              color: '#ffffff',
              backgroundColor: '#7c3aed',
              border: 'none',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              opacity: loading ? 0.7 : 1
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.backgroundColor = '#6d28d9';
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#7c3aed';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            {loading ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg style={{ animation: 'spin 1s linear infinite', width: 20, height: 20, marginRight: 8 }} viewBox="0 0 24 24">
                  <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                {step === 1 ? 'Sending OTP...' : step === 2 ? 'Verifying OTP...' : 'Resetting password...'}
              </span>
            ) : (
              step === 1 ? 'Send OTP' : step === 2 ? 'Verify OTP' : 'Reset Password'
            )}
          </button>

          {/* Back to login */}
          <p style={{ textAlign: 'center', fontSize: '0.875rem', color: '#6b7280', paddingTop: 12 }}>
            Remembered your password?{' '}
            <a href="/login" style={{ color: '#7c3aed', textDecoration: 'none', fontWeight: 600 }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Log in
            </a>
          </p>
        </form>
      </div>

      {/* Right Panel - Decorative */}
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
          background: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '50%',
          filter: 'blur(60px)'
        }} />
        <h2 style={{ color: '#fff', fontSize: '2rem', fontWeight: 700, marginBottom: '16px' }}>Secure Reset</h2>
        <p style={{ color: 'rgba(255,255,255,0.85)', maxWidth: '600px', textAlign: 'center' }}>
          We use email verification to ensure your account stays protected.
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
          h1[style*="fontSize: '2.2rem'"] {
            font-size: 1.8rem !important;
          }
          h2[style*="fontSize: '2rem'"] {
            font-size: 1.6rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ForgotPassword;