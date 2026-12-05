import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowLeft, FiCheckCircle, FiFileText, FiUploadCloud, FiZap, FiUser,
  FiClipboard, FiTarget, FiCreditCard, FiShield, FiBookOpen, FiLogOut,
  FiChevronDown, FiTrash2, FiBell, FiExternalLink,
} from "react-icons/fi";
import { getProfilefunc, saveResumeProfilefunc, deleteAccountfunc } from "../services/auth.api.js";
import { useAuth } from "../Hooks/useAuth.js";
import {
  getAllInterviewReports,
  getMockInterviews,
  getMockInterview,
  deleteInterviewReport,
  deleteMockInterview,
} from "../../interview/services/interview.api.js";
import { getNotifications, markNotificationRead } from "../../../shared/platform.api.js";
import "../style/profile.scss";

const requestMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const navItems = [
  { id: "reports", label: "Previous reports", icon: FiClipboard },
  { id: "mock", label: "AI mock interviews", icon: FiTarget },
  { id: "terms", label: "Terms & conditions", icon: FiBookOpen, href: "/pages/terms" },
  { id: "privacy", label: "Privacy policy", icon: FiShield, href: "/pages/privacy" },
];

export default function Profile() {
  const { user, handleLogout } = useAuth();
  const fileInput = useRef(null);
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [active, setActive] = useState("reports");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [reports, setReports] = useState([]);
  const [mocks, setMocks] = useState([]);
  const [selectedMock, setSelectedMock] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deletingHistoryId, setDeletingHistoryId] = useState(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      getProfilefunc().then(data => mounted && setProfile(data.profile)),
      getAllInterviewReports().then(data => mounted && setReports(data.interviewReports || [])),
      getMockInterviews().then(data => mounted && setMocks(data.mockInterviews || data.interviews || [])),
      getNotifications().then(data => { if (mounted) { setNotifications(data.notifications || []); setUnreadCount(data.unreadCount || 0); } }),
    ]).catch(requestError => {
      if (mounted) setError(requestMessage(requestError, "Some account information could not be loaded."));
    }).finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  const saveResume = async event => {
    event.preventDefault();
    setError(""); setNotice("");
    if (!file) { setError("Choose a PDF resume to upload."); return; }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) { setError("Please upload a PDF resume."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("The resume must be 5 MB or smaller."); return; }
    setSaving(true);
    try {
      const data = await saveResumeProfilefunc(file);
      setProfile(data.profile); setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      setNotice(data.message || "Your resume profile has been saved.");
    } catch (requestError) { setError(requestMessage(requestError, "Could not save your resume.")); }
    finally { setSaving(false); }
  };

  const signOut = async () => {
    try { await handleLogout(); navigate("/login", { replace: true }); }
    catch (requestError) { setError(requestMessage(requestError, "Could not sign out.")); }
  };

  const deleteAccount = async () => {
    const confirmation = window.prompt("This permanently deletes your account, resume, interview reports and mock interview data. Payment history is retained for records. Type DELETE to confirm.");
    if (confirmation !== "DELETE") return;
    setDeleting(true); setError("");
    try {
      await deleteAccountfunc();
      try { await handleLogout(); } catch { /* local session is cleared in handleLogout's finally block */ }
      navigate("/register", { replace: true });
    } catch (requestError) { setError(requestMessage(requestError, "Account deletion failed.")); }
    finally { setDeleting(false); }
  };

  const markRead = async item => {
    if (item.readAt) return;
    try { const response = await markNotificationRead(item._id); setNotifications(items => items.map(n => n._id === item._id ? response.notification : n)); setUnreadCount(count => Math.max(0, count - 1)); } catch { /* keep notification visible if mark-read fails */ }
  };

  const showMockDetails = async mock => {
    if (selectedMock?._id === mock._id) { setSelectedMock(null); return; }
    try {
      const response = await getMockInterview(mock._id);
      setSelectedMock(response.mockInterview || response.interview || mock);
    } catch {
      setSelectedMock(mock);
    }
  };

  const removeReport = async report => {
    const title = report.title || "this interview report";
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    setDeletingHistoryId(report._id);
    try {
      await deleteInterviewReport(report._id);
      setReports(items => items.filter(item => item._id !== report._id));
      setNotice("Interview report deleted.");
    } catch (requestError) {
      setError(requestMessage(requestError, "Could not delete the interview report."));
    } finally {
      setDeletingHistoryId(null);
    }
  };

  const removeMock = async mock => {
    const title = mock.jobRole || "this mock interview";
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    setDeletingHistoryId(mock._id);
    try {
      await deleteMockInterview(mock._id);
      setMocks(items => items.filter(item => item._id !== mock._id));
      setSelectedMock(current => current?._id === mock._id ? null : current);
      setNotice("Mock interview deleted.");
    } catch (requestError) {
      setError(requestMessage(requestError, "Could not delete the mock interview."));
    } finally {
      setDeletingHistoryId(null);
    }
  };

  return (
    <main className="profile-workspace">
      <header className="profile-workspace-topbar">
        <div className="profile-top-actions">
          <div className="profile-notif-wrap">
            <button className="profile-notification" aria-label="Notifications" title="Notifications" onClick={() => setNotifOpen(open => !open)}><FiBell />{unreadCount > 0 && <i />}</button>
            {notifOpen && <div className="profile-notif-panel"><div className="profile-notif-head"><strong>Notifications</strong><span>{unreadCount} unread</span></div>{notifications.length === 0 ? <p className="profile-notif-empty">You're all caught up.</p> : notifications.map(item => <Link key={item._id} to={item.href || "/profile"} className={`profile-notif-item ${item.readAt ? "" : "unread"}`} onClick={() => markRead(item)}><strong>{item.title}</strong><p>{item.body}</p><small>{new Date(item.createdAt).toLocaleString()}</small></Link>)}</div>}
          </div>
          <div className="profile-menu-wrap">
            <button className="profile-menu-trigger" onClick={() => setMenuOpen(open => !open)} aria-expanded={menuOpen}>
              <span className="profile-menu-avatar">{(user?.username || "U").slice(0,1).toUpperCase()}</span>
              <span><strong>{user?.username || "Account"}</strong><small>{user?.role === "admin" ? "Administrator" : "Member"}</small></span>
              <FiChevronDown />
            </button>
            {menuOpen && <div className="profile-dropdown">
              <button onClick={() => { setActive("profile"); setMenuOpen(false); }}>Profile settings</button>
              <Link to="/pages/terms">Terms &amp; conditions</Link>
              <Link to="/pages/privacy">Privacy policy</Link>
              <Link to="/billing">Payment history</Link>
              <Link to="/billing">Plans &amp; credits</Link>
              <button className="profile-dropdown-danger" onClick={deleteAccount}><FiTrash2 /> Delete account</button>
            </div>}
          </div>
        </div>
      </header>

      <div className="profile-workspace-body">
        <aside className="profile-sidebar">
          <div className="profile-sidebar-user">
            <div className="profile-sidebar-avatar">{(user?.username || "U").slice(0,1).toUpperCase()}</div>
            <div><strong>{user?.username || "Your account"}</strong><small>{user?.email || ""}</small></div>
          </div>
          <p className="profile-nav-label">ACCOUNT WORKSPACE</p>
          <nav aria-label="Account navigation">
            {navItems.map(item => {
              const Icon = item.icon;
              return item.href
                ? <Link key={item.id} to={item.href} className="profile-side-link"><Icon />{item.label}</Link>
                : <button key={item.id} className={`profile-side-link ${active === item.id ? "active" : ""}`} onClick={() => setActive(item.id)}><Icon />{item.label}{item.id === "reports" && <span>{reports.length}</span>}{item.id === "mock" && <span>{mocks.length}</span>}</button>;
            })}
          </nav>
          <button className="profile-side-link profile-signout" onClick={signOut}><FiLogOut /> Sign out</button>
        </aside>

        <section className="profile-main">
          <div className="profile-main-heading">
            <div><p className="profile-eyebrow">YOUR ACCOUNT</p><h1>{active === "profile" ? "Profile & resume" : active === "reports" ? "Previous interview reports" : "AI mock interview history"}</h1>
              <p>{active === "profile" ? "Manage your profile and keep your resume ready for tailored practice." : active === "reports" ? "Revisit saved interview strategies, scores, and preparation plans." : "Review completed practice sessions and your performance feedback."}</p></div>
            <Link to="/mock-interview" className="profile-main-cta"><FiZap /> Start mock interview</Link>
          </div>

          {(error || notice) && <p className={`profile-message ${error ? "error" : "success"}`} role={error ? "alert" : "status"}>{error || notice}</p>}

          {active === "profile" && <section className="profile-card">
            <div className="profile-account">
              <div className="profile-avatar">{(user?.username || "U").slice(0,1).toUpperCase()}</div>
              <div><h2>{user?.username || "Your account"}</h2><p>{user?.email || ""}</p>{user?._id && <small className="profile-user-id">User ID: {user._id}</small>}</div>
              <span className="profile-member-pill">{user?.role === "admin" ? "Admin" : "Member"}</span>
            </div>
            <div className="profile-resume-status">
              <div className="profile-status-icon"><FiFileText /></div>
              <div><strong>{loading ? "Checking resume…" : profile?.hasResume ? "Resume saved" : "Resume required"}</strong><p>{profile?.resumeFileName || "Upload a text-based PDF resume to personalize your mock interview."}{profile?.resumeUpdatedAt && <small> · Updated {new Date(profile.resumeUpdatedAt).toLocaleDateString()}</small>}</p></div>
              {profile?.hasResume && <FiCheckCircle className="profile-status-check" />}
            </div>
            <form className="profile-upload-form" onSubmit={saveResume}>
              <label htmlFor="profile-resume">{profile?.hasResume ? "Replace your resume" : "Upload your resume"}<span>PDF only · Maximum 5 MB</span></label>
              <input ref={fileInput} id="profile-resume" type="file" accept="application/pdf,.pdf" required={!profile?.hasResume} onChange={event => { setFile(event.target.files?.[0] || null); setError(""); setNotice(""); }} />
              {file && <p className="profile-selected-file">{file.name}</p>}
              <button type="submit" disabled={saving || loading}>{saving ? <span className="profile-spinner" /> : <FiUploadCloud />}{saving ? "Saving resume…" : profile?.hasResume ? "Replace saved resume" : "Save resume"}</button>
            </form>
            <p className="profile-privacy-note">Your resume is processed into text for personalized question generation. It is stored securely with your account.</p>
            <div className="profile-danger-zone"><div><strong>Delete account</strong><p>Delete account data and interview records. Payment history is retained.</p></div><button onClick={deleteAccount} disabled={deleting}><FiTrash2 />{deleting ? "Deleting…" : "Delete account"}</button></div>
          </section>}

          {active === "reports" && <section className="profile-history-section">
            <div className="profile-history-heading"><div><h2>Saved interview strategies</h2><p>Generated reports with match scores and next steps.</p></div><span>{reports.length} reports</span></div>
            {loading ? <div className="profile-empty">Loading your reports…</div> : reports.length === 0 ? <div className="profile-empty"><FiClipboard /><strong>No reports yet</strong><p>Your generated interview strategies will appear here.</p><Link to="/">Build an interview plan <FiExternalLink /></Link></div> :
              <div className="profile-history-grid">{reports.map(report => <article key={report._id} className="profile-history-card"><div className="profile-history-card-top"><span className="profile-history-icon"><FiClipboard /></span><b className="profile-score">{report.matchScore ?? "—"}{report.matchScore != null ? "%" : ""}</b></div><h3>{report.title || "Interview strategy report"}</h3><p>{report.jobDescription?.slice(0,110) || "Personalized preparation report"}{report.jobDescription?.length > 110 ? "…" : ""}</p><footer><small>{new Date(report.createdAt).toLocaleDateString()}</small><div className="profile-history-actions"><Link to={`/interview/${report._id}`}>View report <FiExternalLink /></Link><button type="button" className="profile-history-delete" onClick={() => removeReport(report)} disabled={deletingHistoryId === report._id} aria-label={`Delete ${report.title || "interview report"}`}><FiTrash2 />{deletingHistoryId === report._id ? "Deleting…" : "Delete"}</button></div></footer></article>)}</div>}
          </section>}

          {active === "mock" && <section className="profile-history-section">
            <div className="profile-history-heading"><div><h2>Mock interview sessions</h2><p>Practice history and evaluation summaries.</p></div><span>{mocks.length} sessions</span></div>
            {loading ? <div className="profile-empty">Loading your mock interview history…</div> : mocks.length === 0 ? <div className="profile-empty"><FiTarget /><strong>No mock interviews yet</strong><p>Completed sessions and scores will be listed here.</p><Link to="/mock-interview">Start your first mock interview <FiExternalLink /></Link></div> :
              <div className="profile-mock-list">{mocks.map(mock => <article className="profile-mock-history" key={mock._id}><div className="profile-mock-history-header"><button className="profile-mock-history-toggle" onClick={() => showMockDetails(mock)}><span className="profile-history-icon"><FiTarget /></span><span className="profile-mock-title"><strong>{mock.jobRole || "Mock interview"}</strong><small>{new Date(mock.createdAt).toLocaleDateString()} · {mock.difficulty || "Medium"} · {mock.status || "Session"}</small></span><b className="profile-score">{mock.totalScore != null ? `${mock.totalScore}%` : "In progress"}</b><FiChevronDown /></button><button type="button" className="profile-mock-delete" onClick={() => removeMock(mock)} disabled={deletingHistoryId === mock._id} aria-label={`Delete ${mock.jobRole || "mock interview"}`}><FiTrash2 />{deletingHistoryId === mock._id ? "Deleting…" : "Delete"}</button></div>{selectedMock?._id === mock._id && <div className="profile-mock-detail"><div><strong>Score</strong><span>{mock.totalScore != null ? `${mock.totalScore}%` : "Not evaluated"}</span></div><div><strong>Strengths</strong><p>{(selectedMock.strengths || mock.strengths || []).join(" · ") || "Feedback will be available after submission."}</p></div><div><strong>Areas to improve</strong><p>{(selectedMock.weaknesses || mock.weaknesses || []).join(" · ") || "No feedback recorded yet."}</p></div>{(selectedMock.answers || mock.answers || []).length > 0 && <div><strong>Answer feedback</strong>{(selectedMock.answers || mock.answers).map((answer, index) => <p key={answer.questionId || index}><b>{answer.question || `Answer ${index + 1}`}:</b> {answer.feedback || "No feedback"}</p>)}</div>}</div>}</article>)}</div>}
          </section>}
        </section>
      </div>
    </main>
  );
}
