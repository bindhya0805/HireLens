import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { logoutUser } from "../../actions/authActions";
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  Divider
} from "@mui/material";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector(state => state?.auth?.isAuthenticated);

  const isTestRoute = location?.pathname === '/test';

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: 1000,
        top: 0,
        left: 0,
        right: 0,
        width: '100%',
        height: '70px',
        backgroundColor: '#ffffff',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)',
        borderBottom: '1px solid #e5e7eb',
      }}
    >
      <Toolbar
        sx={{
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: '1400px',
          width: '100%',
          margin: '0 auto',
          '@media (max-width: 768px)': {
            padding: '12px 10px',
          }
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

        {/* Logout Button */}
        {isAuthenticated && !isTestRoute && (
          <Button
            onClick={handleLogout}
            variant="outlined"
            sx={{
              padding: '10px 18px',
              background: '#ffffff',
              border: '1px solid #d1d5db',
              borderRadius: '10px',
              color: '#0f172a',
              fontSize: '14px',
              fontWeight: 700,
              textTransform: 'none',
              letterSpacing: '0.02em',
              minWidth: '120px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
              '&:hover': {
                transform: 'translateY(-1px)',
                borderColor: '#9ca3af',
                background: '#ffffff',
              }
            }}
          >
            Logout
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
