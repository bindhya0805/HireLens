import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { logoutUser } from "../../actions/authActions";

const Navbar = () => {
  const navbarFixedStyle = {
    zIndex: 1000,
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    width: '100%'
  };

  const codeworkNavbarStyle = {
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)',
    borderBottom: '1px solid #e5e7eb',
    position: 'relative'
  };

  const navWrapperStyle = {
    padding: '12px 20px',
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: '1400px',
    margin: '0 auto'
  };

  const logoutBtnStyle = {
    padding: '10px 18px',
    background: '#ffffff',
    border: '1px solid #d1d5db',
    borderRadius: '10px',
    color: '#0f172a',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
    textTransform: 'none',
    letterSpacing: '0.02em',
    minWidth: '120px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  };

  const dividerStyle = {
    width: '1px',
    height: '40px',
    background: '#e5e7eb',
    marginRight: '16px',
    borderRadius: '1px'
  };

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector(state => state?.auth?.isAuthenticated);

  const isTestRoute = location?.pathname === '/test';

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
  };

  // CSS for hover effects and responsive tweaks (light theme)
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      
      .brand-logo-hover:hover {
        transform: scale(1.02);
      }
      
      .brand-logo-hover:hover .logo-hover {
        filter: none;
      }
      
      .prof-button-pseudo:hover {
        transform: translateY(-1px);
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
                transition: 'all 0.2s ease'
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
                height: '40px',
                width: 'auto',
                marginLeft: '12px',
                marginRight: '12px',
                filter: 'none',
                transition: 'all 0.2s ease'
              }}
            />
          </div>
          {isAuthenticated && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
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

export default Navbar;
