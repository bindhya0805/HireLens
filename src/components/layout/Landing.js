import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const Landing = () => {
  const auth = useSelector(state => state.auth);

  if (auth?.isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const landingContainerStyle = {
    background: 'radial-gradient(1000px 500px at -200px -200px, rgba(6,182,212,0.15) 0%, rgba(6,182,212,0) 60%), radial-gradient(1000px 500px at 120% 120%, rgba(99,102,241,0.12) 0%, rgba(99,102,241,0) 60%), linear-gradient(135deg, #0b1020 0%, #0e1a2b 45%, #0a1420 100%)',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
    paddingTop: '70px',
    position: 'relative',
    boxSizing: 'border-box'
  };

  const landingContentStyle = {
    background: 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.04) 100%)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderRadius: '24px',
    padding: '64px 48px',
    boxShadow: '0 30px 60px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255,255,255,0.12)',
    border: '1px solid rgba(255,255,255,0.15)',
    width: '100%',
    maxWidth: '960px',
    textAlign: 'center',
    position: 'relative',
    zIndex: 2
  };

  const badgeStyle = {
    display: 'inline-block',
    padding: '8px 14px',
    borderRadius: '9999px',
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '0.08em',
    color: '#0b1020',
    background: 'linear-gradient(90deg, #06b6d4 0%, #00d4aa 100%)',
    boxShadow: '0 8px 20px rgba(0, 212, 170, 0.25)',
    marginBottom: '18px'
  };

  const landingTitleStyle = {
    fontSize: '3.2rem',
    fontWeight: 800,
    marginBottom: '20px',
    color: '#e5e7eb',
    lineHeight: 1.15
  };

  const brandTextStyle = {
    background: 'linear-gradient(90deg, #e5e7eb 0%, #06b6d4 60%, #00d4aa 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    fontWeight: 800
  };

  const appNameStyle = {
    fontFamily: 'Roboto, monospace',
    background: 'linear-gradient(90deg, #00d4aa 0%, #06b6d4 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    fontWeight: 800
  };

  const landingSubtitleStyle = {
    fontSize: '1.125rem',
    color: '#cbd5e1',
    marginBottom: '36px',
    lineHeight: 1.75,
    maxWidth: '720px',
    marginLeft: 'auto',
    marginRight: 'auto'
  };

  const landingButtonsStyle = {
    display: 'flex',
    gap: '18px',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: '28px'
  };

  const landingBtnStyle = {
    padding: '14px 28px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: 700,
    textDecoration: 'none',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease',
    border: 'none',
    cursor: 'pointer',
    minWidth: '160px',
    position: 'relative',
    overflow: 'hidden'
  };

  const landingBtnPrimaryStyle = {
    ...landingBtnStyle,
    background: 'linear-gradient(90deg, #06b6d4 0%, #00d4aa 100%)',
    color: '#0b1020',
    boxShadow: '0 10px 20px rgba(0, 212, 170, 0.35)'
  };

  const landingBtnSecondaryStyle = {
    ...landingBtnStyle,
    background: 'transparent',
    color: '#e5e7eb',
    border: '2px solid rgba(255,255,255,0.25)',
    boxShadow: '0 8px 16px rgba(0,0,0,0.25)'
  };

  const featuresRowStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '16px',
    marginTop: '32px'
  };

  const featureItemStyle = {
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '12px',
    padding: '16px',
    color: '#cbd5e1',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  };

  return (
    <div style={landingContainerStyle}>
      <div style={landingContentStyle}>
        <div style={{ marginBottom: 12 }}>
          <span style={badgeStyle}>Smart Proctoring Platform</span>
        </div>
        <h1 style={landingTitleStyle}>
          Elevate online assessments with <span style={brandTextStyle}>precision</span>
          {" "}proctoring by <span style={appNameStyle}>HireLens</span>
        </h1>
        <p style={landingSubtitleStyle}>
          Design secure exams, distribute unique codes, and monitor violations in real time.
          A professional, scalable solution loved by academic institutions and hiring teams.
        </p>
        <div style={landingButtonsStyle}>
          <Link to="/register" style={landingBtnPrimaryStyle}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            Register
          </Link>
          <Link to="/login" style={landingBtnSecondaryStyle}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            Log In
          </Link>
        </div>
        <div style={featuresRowStyle}>
          <div style={featureItemStyle}>
            <span style={{ color: '#00d4aa', fontWeight: 800 }}>✓</span>
            AI-assisted monitoring with face, object and activity checks
          </div>
          <div style={featureItemStyle}>
            <span style={{ color: '#06b6d4', fontWeight: 800 }}>✓</span>
            Real-time dashboards with actionable violation insights
          </div>
          <div style={featureItemStyle}>
            <span style={{ color: '#a78bfa', fontWeight: 800 }}>✓</span>
            Secure, scalable routing and role-based access
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
