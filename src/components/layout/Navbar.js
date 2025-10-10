import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { logoutUser } from "../../actions/authActions";

export default function Navbar() {
  const navbarFixedStyle = {
    zIndex: 1000,
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    width: '100%'
  };

  const codeworkNavbarStyle = {
    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
    boxShadow: '0 2px 20px rgba(0, 0, 0, 0.3)',
    borderBottom: '1px solid rgba(0, 212, 170, 0.2)',
    backdropFilter: 'blur(10px)',
    position: 'relative'
  };

  const navWrapperStyle = {
    padding: '0 20px',
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  };

  const logoutBtnStyle = {
    padding: '10px 20px',
    background: 'linear-gradient(45deg, #000000, #2d2d2d)',
    border: 'none',
    borderRadius: '12px',
    color: 'white',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    minWidth: '120px',
    position: 'relative',
    overflow: 'hidden'
  };

  const dividerStyle = {
    width: '2px',
    height: '40px',
    background: 'linear-gradient(180deg, transparent 0%, rgba(0, 212, 170, 0.5) 25%, rgba(0, 212, 170, 0.8) 50%, rgba(0, 212, 170, 0.5) 75%, transparent 100%)',
    marginRight: '16px',
    borderRadius: '1px'
  };

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector(state => state?.auth?.isAuthenticated);
  const user = useSelector(state => state?.auth?.user);

  const isTestRoute = location?.pathname === '/test';

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
  };

  const handleCreateExam = () => {
    navigate('/dashboard', { state: { openCreateExam: true } });
  };

  // CSS for pseudo-elements and hover effects
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .navbar-pseudo::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(90deg, 
          transparent 0%, 
          rgba(0, 212, 170, 0.05) 25%, 
          rgba(0, 168, 255, 0.05) 75%, 
          transparent 100%);
        pointer-events: none;
      }
      
      .brand-logo-hover:hover {
        color: #00d4aa !important;
        transform: scale(1.02);
      }
      
      .brand-logo-hover:hover .logo-hover {
        filter: brightness(0) invert(1) sepia(1) saturate(5) hue-rotate(140deg);
      }
      
      @media (max-width: 768px) {
        .responsive-wrapper {
          padding: 0 10px !important;
        }
        
        .responsive-logo {
          height: 40px !important;
          margin-right: 8px !important;
        }
      }
      
      @media (max-width: 480px) {
        .responsive-logo {
          height: 35px !important;
          margin-right: 6px !important;
        }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="navbar-fixed" style={navbarFixedStyle}>
      <nav className="navbar-pseudo" style={codeworkNavbarStyle}>
        <div className="nav-wrapper responsive-wrapper" style={navWrapperStyle}>
          <div style={{ display: 'flex', alignItems: 'center' }}>            
            <img 
              src="/hirelens.png" 
              alt="Hirelens Logo" 
              className="logo-hover responsive-logo"
              style={{
                height: '70px',
                width: 'auto',
                filter: 'none',
                transition: 'all 0.3s ease'
              }}
            />
            <div 
              className="logo-divider"
              style={dividerStyle}
            ></div>
            <img 
              src="/codework.png" 
              alt="Codework Logo" 
              className="logo-hover responsive-logo"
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
          {isAuthenticated && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              {user?.userType === true && (
                <button
                  className="prof-button-pseudo"
                  onClick={handleCreateExam}
                  style={{
                    background: 'linear-gradient(45deg, #00d4aa, #00a8ff)',
                    border: 'none',
                    borderRadius: '10px',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    padding: '12px 25px',
                    minWidth: '150px',
                    boxShadow: '0 4px 12px rgba(0, 212, 170, 0.3)'
                  }}
                >
                  Create Exam
                </button>
              )}
              {!isTestRoute && (
                <button
                  className="prof-button-pseudo"
                  onClick={handleLogout}
                  style={logoutBtnStyle}
                >
                  Logout
                </button>
              )}
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
