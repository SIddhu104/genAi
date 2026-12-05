import React, { useState, useRef, useEffect } from "react";
import "../style/home.scss";
import { FaBriefcase, FaStar } from "react-icons/fa";
import { FiUploadCloud, FiUser, FiInfo, FiLogOut  } from "react-icons/fi";
import { useInterview } from "../Hooks/useInterview.js";
import { useAuth } from "../../auth/Hooks/useAuth.js";
import { Link, useNavigate } from "react-router-dom";
import Loading from "../../auth/components/Loading.jsx";

const Home = () => {

  const { loading,generateReport,reports,getAllReports,} = useInterview();
  const { handleLogout: logout, user } = useAuth();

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

  const handleLogout = async () => {
    setPageError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setPageError(error.response?.data?.message || "Could not log out. Please try again.");
    }
  };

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

  <div className="home-actions">
    <Link to="/profile" className="button primary-button home-profile-link"><FiUser /> Profile</Link>
    <Link to="/billing" className="button primary-button home-profile-link">{user?.credits ?? 0} credits</Link>
    {user?.role === "admin" && <Link to="/admin" className="button primary-button home-profile-link">Admin</Link>}
    <button onClick={() => navigate("/mock-interview")} className="button primary-button home-mock-link">AI Mock Interview</button>
    <button className="logout-btn" onClick={handleLogout}>
      <FiLogOut /> Logout
    </button>
  </div>
</div>

      <section className="studio-hero" aria-labelledby="studio-hero-title">
        <div className="studio-hero-copy">
          <span className="studio-kicker">INTERVIEW STUDIO / AI CAREER WORKSPACE</span>
          <h2 id="studio-hero-title">Prepare. Practice.<br/><em>Own the interview.</em></h2>
          <p>Build a tailored interview strategy, rehearse with an AI interviewer, and turn every session into measurable progress.</p>
          <div className="studio-hero-actions">
            <button type="button" className="studio-cta" onClick={() => document.getElementById("jobDescription")?.focus()}>Build my interview plan <span>↗</span></button>
            <button type="button" className="studio-ghost" onClick={() => navigate("/mock-interview")}>Start AI mock interview</button>
          </div>
          <div className="studio-proof"><span><b>01</b> Personal strategy</span><span><b>02</b> Live practice</span><span><b>03</b> Actionable feedback</span></div>
        </div>
        <div className="studio-hero-visual" aria-hidden="true">
          <div className="studio-orbit orbit-one"></div><div className="studio-orbit orbit-two"></div>
          <div className="studio-glow"></div>
          <div className="studio-visual-window">
            <div className="studio-window-top"><span className="studio-window-dots">● ● ●</span><span>PERFORMANCE OVERVIEW</span><span className="studio-live">● LIVE</span></div>
            <div className="studio-score"><div><small>INTERVIEW READINESS</small><strong>84<span>%</span></strong><label>Strong foundation · keep improving</label></div><div className="studio-ring"><span>84%</span></div></div>
            <div className="studio-bars"><div><span>Technical skills</span><i><b style={{width:"88%"}}></b></i><strong>88</strong></div><div><span>Communication</span><i><b style={{width:"76%"}}></b></i><strong>76</strong></div><div><span>Problem solving</span><i><b style={{width:"82%"}}></b></i><strong>82</strong></div></div>
            <div className="studio-window-foot"><span>✦ AI insights ready</span><span>YOUR NEXT STEP <b>→</b></span></div>
          </div>
          <div className="studio-float-card float-top"><span>✦</span><div><b>Personalized by AI</b><small>Built around your role</small></div></div>
          <div className="studio-float-card float-bottom"><span>↗</span><div><b>Progress that compounds</b><small>Practice · Review · Improve</small></div></div>
        </div>
      </section>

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
              <Link
                key={report._id}
                to={`/interview/${report._id}`}
                className="report-card"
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
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}

      <div className="footer-links">
        <span>AI interview practice · Built for focused preparation</span>
        <Link to="/pages/about">About</Link>
        <Link to="/pages/terms">Terms</Link>
        <Link to="/pages/privacy">Privacy</Link>
        <Link to="/contact">Contact</Link>
      </div>
    </main>
  );
};

export default Home;