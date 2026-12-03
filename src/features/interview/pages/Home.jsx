import React, { useState, useRef, useEffect } from "react";
import "../style/home.scss";
import { FaBriefcase, FaStar } from "react-icons/fa";
import { FiUploadCloud, FiUser, FiInfo, FiLogOut  } from "react-icons/fi";
import { useInterview } from "../Hooks/useInterview.js";
import { useNavigate } from "react-router-dom";
import Loading from "../../auth/components/Loading.jsx";
import { logoutfunc } from "../../auth/services/auth.api.js";

const Home = () => {

  const { loading,generateReport,reports,getAllReports,} = useInterview();

  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");

  const resumeInputRef = useRef();

  const navigate = useNavigate();

  // Fetch all reports when Home loads
  useEffect(() => {
    getAllReports();
  }, []);

   const handleLogout =  async ()=>{
  try {
     await logoutfunc()
     navigate('/login')
  }
  catch(e){
    console.error(e)
  }
 }

  const handleGenerateReport = async () => {
    try {
      const resumeFile = resumeInputRef.current?.files?.[0];

      const data = await generateReport({
        selfDescription,
        jobDescription,
        resumeFile,
      });

      // Refresh reports list
      await getAllReports();

      navigate(`/interview/${data._id}`);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <main className="home">
      {/* Heading */}
   <div className="home-header">
  <div className="page-heading">
    <h1>
      Create Your Custom{" "}
      <span className="highlight-text">Interview Plan</span>
    </h1>

    <p>
      Let our AI analyze the job requirements and your unique profile to
      build a winning strategy.
    </p>
  </div>

  <button onClick={() => navigate("/mock-interview")} className="button primary-button" style={{marginRight:12}}>AI Mock Interview</button>

  <button
    className="logout-btn"
    onClick={handleLogout}
  >
      <FiLogOut />
    Logout
  </button>
</div>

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
                accept=".pdf"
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

      {/* Recent Reports */}

      <div className="reports-section">
        <div className="reports-header">
          <h2>Previous Interview Reports</h2>
          <span className="reports-count">
            {reports?.length || 0} Total
          </span>
        </div>

        {reports.length === 0 ? (
          <div className="empty-reports">
            <FaBriefcase className="empty-icon" />
            <p>No reports generated yet.</p>
            <small>
              Your generated interview strategies will appear here.
            </small>
          </div>
        ) : (
          <div className="reports-grid">
            {reports.map((report) => (
              <div
                key={report._id}
                className="report-card"
                onClick={() => navigate(`/interview/${report._id}`)}
              >
                <div className="report-card-top">
                  <h3>{report.title}</h3>

                  <span
                    className={`score-badge ${
                      report.matchScore >= 75
                        ? "high"
                        : report.matchScore >= 50
                        ? "mid"
                        : "low"
                    }`}
                  >
                    {report.matchScore}%
                  </span>
                </div>

                <div className="score-bar">
                  <div
                    className="score-fill"
                    style={{
                      width: `${report.matchScore}%`,
                    }}
                  />
                </div>

                <div className="report-card-footer">
                  <small>
                    {new Date(report.createdAt).toLocaleDateString()}
                  </small>

                  <span className="view-link">
                    View Report →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}

      <div className="footer-links">
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms of Service</a>
        <a href="/help">Help Center</a>

      </div>
    </main>
  );
};

export default Home;