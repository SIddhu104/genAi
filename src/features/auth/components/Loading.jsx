import React from "react";
import "../style/Loading.scss";

/** Full-screen, text-free loading animation. */
const Loading = () => {
  return (
    <div className="loading-overlay" role="status" aria-label="Loading">
      <div className="loading-visual" aria-hidden="true">
        <div className="loading-halo loading-halo-outer" />
        <div className="loading-halo loading-halo-inner" />
        <div className="loading-orbit loading-orbit-one">
          <span className="loading-orb" />
        </div>
        <div className="loading-orbit loading-orbit-two">
          <span className="loading-orb" />
        </div>
        <div className="loading-center">
          <span className="loading-center-glow" />
          <svg viewBox="0 0 48 48" className="loading-mark" focusable="false">
            <path d="M24 5.5 28.3 18l12.2 6-12.2 6L24 42.5 19.7 30 7.5 24l12.2-6L24 5.5Z" />
            <path d="m35.5 5 1.8 5.2 5.2 1.8-5.2 1.8-1.8 5.2-1.8-5.2-5.2-1.8 5.2-1.8L35.5 5Z" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default Loading;
