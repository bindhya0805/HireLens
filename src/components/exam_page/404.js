import React, { useEffect } from 'react';

const PageNotFound = () => {
  // Disable Right click
  if (document.addEventListener) {
    document.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    }, false);
  }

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
      
      @keyframes pulse {
        0%, 100% {
          transform: scale(1);
        }
        50% {
          transform: scale(1.05);
        }
      }
      
      .error-container-pseudo::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(circle at 20% 80%, #ff6b6b 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, #ffa726 0%, transparent 50%);
        opacity: 0.1;
        z-index: 1;
      }
      
      .error-container-pseudo::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-image: 
          linear-gradient(rgba(255, 107, 107, 0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255, 107, 107, 0.03) 1px, transparent 1px);
        background-size: 50px 50px;
        z-index: 1;
      }
      
      .error-icon {
        animation: pulse 2s infinite;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  return (
    <div 
      className="error-container-pseudo" 
      style={{
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #000000 100%)',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        position: 'relative'
      }}
    >
      <div 
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '60px 40px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          width: '100%',
          maxWidth: '600px',
          textAlign: 'center',
          position: 'relative',
          zIndex: 2,
          animation: 'slideInUp 0.8s ease-out'
        }}
      >
        {/* Error Icon */}
        <div 
          className="error-icon"
          style={{
            fontSize: '4rem',
            marginBottom: '20px',
            color: '#ff6b6b'
          }}
        >
          ⚠️
        </div>
        
        {/* Error Title */}
        <h1 
          style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            marginBottom: '15px',
            background: 'linear-gradient(45deg, #ff6b6b, #ffa726)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontFamily: 'Roboto, monospace'
          }}
        >
          404 - Page Not Found
        </h1>
        
        {/* Error Message */}
        <p 
          style={{
            fontSize: '1.2rem',
            color: '#666666',
            marginBottom: '30px',
            lineHeight: '1.6'
          }}
        >
          The page you're looking for doesn't exist or has been moved.
        </p>
        
        {/* Warning Message */}
        <div 
          style={{
            background: 'rgba(255, 107, 107, 0.1)',
            border: '1px solid rgba(255, 107, 107, 0.3)',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '30px'
          }}
        >
          <p 
            style={{
              color: '#ff6b6b',
              fontSize: '1rem',
              fontWeight: '600',
              margin: 0
            }}
          >
            🔒 This action has been recorded for security purposes
          </p>
        </div>
        
        {/* Back Button */}
        <button
          onClick={() => window.history.back()}
          style={{
            background: 'linear-gradient(45deg, #1a1a1a, #2d2d2d)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            padding: '15px 30px',
            fontSize: '16px',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
            position: 'relative',
            overflow: 'hidden'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
          }}
        >
          Go Back
        </button>
        
        {/* Footer */}
        <div 
          style={{
            position: 'absolute',
            bottom: '15px',
            right: '20px',
            fontSize: '10px',
            color: '#cccccc',
            fontWeight: '600',
            letterSpacing: '2px',
            fontFamily: 'monospace'
          }}
        >
          PROCTO
        </div>
      </div>
    </div>
  );
};

export default PageNotFound;