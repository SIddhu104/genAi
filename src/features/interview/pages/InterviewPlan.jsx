import React, { useState, useRef, useEffect } from "react";
import "../style/home.scss";
import { FaBriefcase, FaStar } from "react-icons/fa";
import { FiUploadCloud, FiUser, FiInfo } from "react-icons/fi";
import { useInterview } from "../Hooks/useInterview.js";
import { Link, useNavigate } from "react-router-dom";
import Loading from "../../auth/components/Loading.jsx";

const Home = () => {

  const { loading,generateReport,getAllReports,} = useInterview();

  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");
  const [pageError, setPageError] = useState("");

  const resumeInputRef = useRef();

  const navigate = useNavigate();

  useEffect(() => {
    getAllReports().catch(error => {
      setPageError(error.response?.data?.message || "Could not load previous reports.");
    });
  }, [getAllReports]);

  const handleGenerateReport = async () => {
    setPageError("");
    const resumeFile = resumeInputRef.current?.files?.[0];
    if (!jobDescription.trim()) {
      setPageError("Enter the target job description before generating a report.");
      return;
    }
    if (!resumeFile && !selfDescription.trim()) {
      setPageError("Upload a PDF resume or enter a self-description.");
      return;
    }
    if (resumeFile && resumeFile.type !== "application/pdf") {
      setPageError("Please upload a PDF resume.");
      return;
    }
    if (resumeFile && resumeFile.size > 5 * 1024 * 1024) {
      setPageError("The resume must be 5 MB or smaller.");
      return;
    }

    try {
      const data = await generateReport({
        selfDescription,
        jobDescription,
        resumeFile,
      });
      if (!data?._id) throw new Error("The report could not be created. Please try again.");
      navigate(`/interview/${data._id}`);
    } catch (error) {
      setPageError(error.response?.data?.message || error.message || "Could not generate the interview report.");
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <main className="home">
      {/* Heading */}
   <div className="home-header">
  <div className="page-heading builder-heading">
    <h1>
      Build Your Interview{" "}
      <span className="highlight-text">Strategy</span>
    </h1>

    <p>
      Describe your target role and background to generate a focused preparation plan.
    </p>
  </div>

</div>

      {pageError && <p className="home-error" role="alert">{pageError}</p>}

      {/* Main Content */}

      <div className="interview-input-group">
        <div className="columns">
          <div className="left">
            <label htmlFor="jobDescription">
              <FaBriefcase /> Target Job Description
              <span className="badge required">Required</span>
            </label>

            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              id="jobDescription"
              maxLength={5000}
              placeholder={`Paste the full job description here...\ne.g. "Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design..."`}
            />

            <span className="char-count">
              {jobDescription.length} / 5000 chars
            </span>
          </div>

          <div className="right">
            <div className="input-group">
              <p>
                <FiUser /> Your Profile
              </p>

              <label>
                Upload Resume{" "}
                <span className="badge best-results">Best Results</span>
              </label>

              <label className="file-label" htmlFor="resume">
                <FiUploadCloud className="upload-icon" />
                Click to upload or drag &amp; drop
                <small>PDF only (Max 5MB)</small>
              </label>

              <input
                hidden
                ref={resumeInputRef}
                type="file"
                id="resume"
                accept="application/pdf,.pdf"
              />
            </div>

            <div className="divider">OR</div>

            <div className="input-group">
              <label htmlFor="selfDescription">
                Quick Self-Description
              </label>

              <textarea
                id="selfDescription"
                value={selfDescription}
                onChange={(e) => setSelfDescription(e.target.value)}
                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
              />
            </div>

            <div className="info-banner">
              <FiInfo />
              <span>
                Either a <b>Resume</b> or a <b>Self Description</b> is required
                to generate a personalized plan. Using both can generate better
                results.
              </span>
            </div>
          </div>
        </div>

        <div className="action-bar">
          <small>AI-Powered Strategy Generation · Approx 30s</small>

          <button
            className="primary-button button"
            onClick={handleGenerateReport}
          >
            <FaStar /> Generate My Interview Strategy
          </button>
        </div>
      </div>

    </main>
  );
};

export default Home;