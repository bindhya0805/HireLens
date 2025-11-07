import React, { useState } from "react";

// Simple image component with a fallback source
export const ImageWithFallback = ({ src, alt, className, fallbackSrc = "/hirelens.png", style }) => {
  const [currentSrc, setCurrentSrc] = useState(src);

  const handleError = () => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      onError={handleError}
      className={className}
      style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", ...style }}
    />
  );
};

export default ImageWithFallback;