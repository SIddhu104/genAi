import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiCheckCircle, FiFileText, FiUploadCloud, FiZap } from "react-icons/fi";
import { getProfilefunc, saveResumeProfilefunc, deleteMyAccountfunc } from "../services/auth.api.js";
import { useAuth } from "../Hooks/useAuth.js";
import "../style/profile.scss";

const requestMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [profile, setProfile] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    getProfilefunc()
      .then(data => {
        if (active) setProfile(data.profile);
      })
      .catch(requestError => {
        if (active) setError(requestMessage(requestError, "Could not load your profile."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const saveResume = async event => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!file) {
      setError("Choose a PDF resume to upload.");
      return;
    }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF resume.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("The resume must be 5 MB or smaller.");
      return;
    }

    setSaving(true);
    try {
      const data = await saveResumeProfilefunc(file);
      setProfile(data.profile);
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      setNotice(data.message || "Your resume profile has been saved.");
    } catch (requestError) {
      setError(requestMessage(requestError, "Could not save your resume."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="profile-page">
      <header className="profile-topbar">
        <Link to="/" className="profile-back-link"><FiArrowLeft aria-hidden="true" /> Dashboard</Link>
        <Link to="/mock-interview" className="profile-mock-link"><FiZap aria-hidden="true" /> AI Mock Interview</Link>
      </header>

      <section className="profile-heading">
        <p className="profile-eyebrow">YOUR ACCOUNT</p>
        <h1>Profile &amp; resume</h1>
        <p>Keep your resume ready so mock interviews can be tailored to your experience.</p>
      </section>

      {(error || notice) && (
        <p className={`profile-message ${error ? "error" : "success"}`} role={error ? "alert" : "status"}>
          {error || notice}
        </p>
      )}

      <section className="profile-card">
        <div className="profile-account">
          <div className="profile-avatar" aria-hidden="true">{(user?.username || "U").slice(0, 1).toUpperCase()}</div>
          <div>
            <h2>{user?.username || "Your account"}</h2>
            <p>{user?.email || ""}</p>
          </div>
        </div>

        <div className="profile-resume-status">
          <div className="profile-status-icon"><FiFileText aria-hidden="true" /></div>
          <div>
            <strong>{loading ? "Checking resume…" : profile?.hasResume ? "Resume saved" : "Resume required"}</strong>
            <p>
              {profile?.resumeFileName || "Upload a text-based PDF resume to personalize your mock interview."}
            </p>
            {profile?.resumeUpdatedAt && (
              <small>Last updated {new Date(profile.resumeUpdatedAt).toLocaleDateString()}</small>
            )}
          </div>
          {profile?.hasResume && <FiCheckCircle className="profile-status-check" aria-label="Resume saved" />}
        </div>

        <form className="profile-upload-form" onSubmit={saveResume}>
          <label htmlFor="profile-resume">
            {profile?.hasResume ? "Replace your resume" : "Upload your resume"}
            <span>PDF only · Maximum 5 MB</span>
          </label>
          <input
            ref={fileInput}
            id="profile-resume"
            type="file"
            accept="application/pdf,.pdf"
            required={!profile?.hasResume}
            onChange={event => {
              setFile(event.target.files?.[0] || null);
              setError("");
              setNotice("");
            }}
          />
          {file && <p className="profile-selected-file">{file.name}</p>}
          <button type="submit" disabled={saving || loading}>
            {saving ? <span className="profile-spinner" aria-hidden="true" /> : <FiUploadCloud aria-hidden="true" />}
            {saving ? "Saving resume…" : profile?.hasResume ? "Replace saved resume" : "Save resume"}
          </button>
        </form>

        <p className="profile-privacy-note">
          The PDF is processed into text for question generation. The mock interview uses your saved resume and does not ask you to paste it again.
        </p>
      </section>
      <section className="profile-danger-zone">
        <div><h2>Delete account</h2><p>This permanently removes your account and profile. This action cannot be undone.</p></div>
        <button type="button" className="profile-delete-button" onClick={async () => {
          if (!window.confirm("Delete your account permanently? This cannot be undone.")) return;
          try { await deleteMyAccountfunc(); localStorage.removeItem("token"); navigate("/login", { replace: true }); }
          catch (e) { setError(requestMessage(e, "Could not delete account.")); }
        }}>Delete my account</button>
      </section>
    </main>
  );
}
