import React, { Component } from "react";
import { Link, Navigate } from "react-router-dom";
import PropTypes from "prop-types";
import { connect } from "react-redux";

/**
 * Creates the landing page that has 2 buttons Register and Login
 * Button presses redirect to the correct component
 */
class Landing extends Component {

  render() {
    const { auth } = this.props;
    if (auth?.isAuthenticated) {
      return <Navigate to="/dashboard" replace />;
    }
    const landingContainerStyle = {
      background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #000000 100%)',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative',
      boxSizing: 'border-box'
    };

    const landingContentStyle = {
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      borderRadius: '20px',
      padding: '60px 40px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
      border: '1px solid rgba(0, 0, 0, 0.1)',
      width: '100%',
      maxWidth: '800px',
      textAlign: 'center',
      position: 'relative',
      zIndex: 2,
      animation: 'slideInUp 0.8s ease-out'
    };

    const landingTitleStyle = {
      fontSize: '3rem',
      fontWeight: '700',
      marginBottom: '20px',
      color: '#1a1a1a',
      lineHeight: '1.2'
    };

    const brandTextStyle = {
      background: 'linear-gradient(45deg, #000000, #2d2d2d, #00d4aa)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      fontWeight: '800'
    };

    const appNameStyle = {
      fontFamily: 'Roboto, monospace',
      background: 'linear-gradient(45deg, #00d4aa, #00a8ff)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      fontWeight: '800'
    };

    const landingSubtitleStyle = {
      fontSize: '1.2rem',
      color: '#666666',
      marginBottom: '40px',
      lineHeight: '1.6',
      maxWidth: '600px',
      marginLeft: 'auto',
      marginRight: 'auto'
    };

    const landingButtonsStyle = {
      display: 'flex',
      gap: '20px',
      justifyContent: 'center',
      flexWrap: 'wrap',
      marginTop: '40px'
    };

    const landingBtnStyle = {
      padding: '15px 30px',
      borderRadius: '12px',
      fontSize: '16px',
      fontWeight: '600',
      textDecoration: 'none',
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      transition: 'all 0.3s ease',
      border: 'none',
      cursor: 'pointer',
      minWidth: '160px',
      position: 'relative',
      overflow: 'hidden'
    };

    const landingBtnPrimaryStyle = {
      ...landingBtnStyle,
      background: 'linear-gradient(45deg, #000000, #2d2d2d)',
      color: 'white',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
    };

    const landingBtnSecondaryStyle = {
      ...landingBtnStyle,
      background: 'transparent',
      color: '#1a1a1a',
      border: '2px solid #1a1a1a',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
    };

    return (
      <div style={landingContainerStyle}>
        <div style={landingContentStyle}>
          <h1 style={landingTitleStyle}>
            <span style={brandTextStyle}>Proctor</span> your online interviews with{" "}
            <span style={appNameStyle}>HireLens</span> and ensure cheating free interviews!
          </h1>
          <p style={landingSubtitleStyle}>
            Create an interview exam, share unique code with candidates and monitor cheating attempts in real time from the dashboard. It's 
            that simple!
          </p>
          <div style={landingButtonsStyle}>
            <Link
              to="/register"
              style={landingBtnPrimaryStyle}
            >
              Register
            </Link>
            <Link
              to="/login"
              style={landingBtnSecondaryStyle}
            >
              Log In
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
Landing.propTypes = {
  auth: PropTypes.object.isRequired
};

const mapStateToProps = state => ({
  auth: state.auth
});

export default connect(mapStateToProps)(Landing);