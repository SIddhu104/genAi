import React from "react";
import "../style/Loading.scss";

const Loading = ({ text = "Generating your report..." }) => {
  return (
    <div className="loading-overlay">
      <div className="loading-box">
        <div className="spinner">
          <div className="spinner-ring"></div>
          <div className="spinner-core"></div>
        </div>
        <p className="loading-text">{text}</p>
        <div className="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
};

export default Loading;