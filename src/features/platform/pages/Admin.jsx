import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../auth/Hooks/useAuth.js";
import {
  FiActivity, FiBell, FiCreditCard, FiDownload, FiFileText, FiHome, FiInbox,
  FiLayers, FiLogOut, FiMail, FiShield, FiUsers,
} from "react-icons/fi";
import {
  createAdminUser, createPlan, deleteAdminUser, deletePlan, exportAdminUsers,
  getAdminContent, getAdminFeatures, getAdminPlans, getAdminUsers, getSupportTicket,
  getSupportTickets, replyToSupportTicket, updateAdminContent, updateAdminFeature,
  getAdminAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement, getAdminPayments,
  updateAdminUser, updatePlan, updateSupportTicket, sendAdminEmail, sendAdminVerificationEmail, getNotifications, markNotificationRead,
  getAdminResumeTemplates, createAdminResumeTemplate, deleteAdminResumeTemplate,
} from "../../../shared/platform.api.js";
import "./platform.scss";

const createEmptyPlanForm = () => ({
  name: "",
  description: "",
  credits: "100",
  price: "99",
  currency: "inr",
  features: ["interview_report", "resume_creation", "mock_interview"],
});

const formatPlanPrice = (priceMinor, currency) => new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: String(currency || "inr").toUpperCase(),
}).format(Number(priceMinor || 0) / 100);

const sections = [
  { slug: "overview", label: "Overview", icon: FiHome },
  { slug: "users", label: "Users", icon: FiUsers },
  { slug: "admins", label: "Admins", icon: FiShield },
  { slug: "email", label: "Email", icon: FiMail },
  { slug: "exports", label: "Exports", icon: FiDownload },
  { slug: "payments", label: "Payments", icon: FiCreditCard },
  { slug: "plans", label: "Plans", icon: FiLayers },
  { slug: "features", label: "Features", icon: FiActivity },
  { slug: "pages", label: "Pages", icon: FiFileText },
  { slug: "resume-format", label: "Resume Templates", icon: FiFileText },
  { slug: "announcements", label: "Announcements", icon: FiBell },
  { slug: "support", label: "Contact Inbox", icon: FiInbox },
];
export default function Admin() {
  const { user, handleLogout } = useAuth();
  const { section } = useParams();
  const navigate = useNavigate();
  const active = sections.find(item => item.slug === section)?.label || "Overview";
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalAdmins, setTotalAdmins] = useState(0);
  const [accountTotal, setAccountTotal] = useState(0);
  const [accountPage, setAccountPage] = useState(1);
  const [accountSearch, setAccountSearch] = useState("");
  const [accountSearchInput, setAccountSearchInput] = useState("");
  const [plans, setPlans] = useState([]);
  const [features, setFeatures] = useState([]);
  const [pages, setPages] = useState([]);
  const [pageSelection, setPageSelection] = useState("about");
  const [resumeTemplates, setResumeTemplates] = useState([]);
  const [resumeTemplateForm, setResumeTemplateForm] = useState({ name: "", layout: "modern" });
  const [resumeTemplateSaving, setResumeTemplateSaving] = useState(false);
  const [deletingResumeTemplateId, setDeletingResumeTemplateId] = useState("");
  const [announcements, setAnnouncements] = useState([]);
  const [adminPayments, setAdminPayments] = useState([]);
  const [paymentSearch, setPaymentSearch] = useState("");
  const [announcementForm, setAnnouncementForm] = useState({ title: "", body: "", active: true });
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketComposeOpen, setTicketComposeOpen] = useState(false);
  const [ticketEmailDraft, setTicketEmailDraft] = useState({ to: "", subject: "", message: "" });
  const [ticketEmailSending, setTicketEmailSending] = useState(false);
  const [ticketSearch, setTicketSearch] = useState("");
  const [reply, setReply] = useState("");
  const [userForm, setUserForm] = useState({ username: "", email: "" });
  const [adminForm, setAdminForm] = useState({ username: "", email: "" });
  const [accountEdit, setAccountEdit] = useState(null);
  const [editPlanId, setEditPlanId] = useState("");
  const [emailForm, setEmailForm] = useState({ to: "", subject: "", message: "" });
  const [planForm, setPlanForm] = useState(createEmptyPlanForm);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deletingPlanId, setDeletingPlanId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [adminNotifications, setAdminNotifications] = useState([]);
  const [adminUnread, setAdminUnread] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const loadUsers = useCallback(async (page, search, role) => {
    const result = await getAdminUsers({ page, limit: 25, search, role });
    setUsers(result.users || []);
    setAccountTotal(result.total || 0);
    setAccountPage(result.page || page);
  }, []);
  const loadOverviewAccounts = useCallback(async () => {
    const [usersResult, adminsResult] = await Promise.all([
      getAdminUsers({ page: 1, limit: 1, role: "user" }),
      getAdminUsers({ page: 1, limit: 1, role: "admin" }),
    ]);
    setTotalUsers(usersResult.total || 0);
    setTotalAdmins(adminsResult.total || 0);
  }, []);
  const loadPlans = useCallback(async () => setPlans((await getAdminPlans()).plans || []), []);
  const loadFeatures = useCallback(async () => setFeatures((await getAdminFeatures()).features || []), []);
  const loadPages = useCallback(async () => setPages((await getAdminContent()).content || []), []);
  const loadResumeTemplates = useCallback(async () => setResumeTemplates((await getAdminResumeTemplates()).templates || []), []);
  const loadAnnouncements = useCallback(async () => setAnnouncements((await getAdminAnnouncements()).announcements || []), []);
  const loadPayments = useCallback(async () => setAdminPayments((await getAdminPayments()).payments || []), []);
  const loadTickets = useCallback(async () => setTickets((await getSupportTickets()).tickets || []), []);

  const returnToApp = () => navigate("/", { replace: true });
  const signOut = async () => {
    setError("");
    try {
      await handleLogout();
      navigate("/login", { replace: true });
    } catch (logoutError) {
      setError(logoutError.response?.data?.message || "Could not sign out. Please try again.");
    }
  };

  useEffect(() => {
    if (!sections.some(item => item.slug === section)) {
      navigate("/admin/overview", { replace: true });
    }
  }, [navigate, section]);

  const loadActive = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const requests = [];
      if (active === "Overview") requests.push(loadOverviewAccounts());
      if (active === "Users") requests.push(loadUsers(accountPage, accountSearch, "user"));
      if (active === "Admins") requests.push(loadUsers(accountPage, accountSearch, "admin"));
      if (active === "Overview" || active === "Plans") requests.push(loadPlans());
      if (active === "Overview" || active === "Features") requests.push(loadFeatures());
      if (active === "Overview" || active === "Payments") requests.push(loadPayments());
      if (active === "Overview" || active === "Announcements") requests.push(loadAnnouncements());
      if (active === "Overview" || active === "Contact Inbox") requests.push(loadTickets());
      if (active === "Pages") requests.push(loadPages());
      if (active === "Resume Templates") requests.push(loadResumeTemplates());
      await Promise.all(requests);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load admin data.");
    } finally {
      setLoading(false);
    }
  }, [active, accountPage, accountSearch, loadUsers, loadOverviewAccounts, loadPlans, loadFeatures, loadPages, loadResumeTemplates, loadTickets, loadAnnouncements, loadPayments]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => { if (active) loadActive(); });
    return () => { active = false; };
  }, [loadActive]);

  useEffect(() => {
    let mounted = true;
    getNotifications().then(data => {
      if (mounted) { setAdminNotifications(data.notifications || []); setAdminUnread(data.unreadCount || 0); }
    }).catch(() => {});
    return () => { mounted = false; };
  }, []);

  const readAdminNotification = async notification => {
    if (notification.readAt) return;
    try {
      const response = await markNotificationRead(notification._id);
      setAdminNotifications(items => items.map(item => item._id === notification._id ? response.notification : item));
      setAdminUnread(count => Math.max(0, count - 1));
    } catch { /* leave it unread if the request fails */ }
  };

  const run = async action => {
    setError("");
    setNotice("");
    try {
      const message = await action();
      if (message) setNotice(message);
      await loadActive();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "The admin action failed.");
    }
  };

  const saveUserField = async (id, field, value) => {
    await run(async () => { await updateAdminUser(id, { [field]: value }); return "User updated."; });
  };
  const exportUsers = async () => {
    setExporting(true);
    try {
      const blob = await exportAdminUsers();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "users.xlsx";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not export users.");
    } finally {
      setExporting(false);
    }
  };
  const composeEmailFor = address => {
    setEmailForm({ to: address, subject: "", message: "" });
    setAccountEdit(null);
    navigate("/admin/email");
  };
  const sendVerificationEmail = id => run(async () => {
    const response = await sendAdminVerificationEmail(id);
    return response.message || "Verification email sent.";
  });
  const openTicket = async id => {
    setTicketComposeOpen(false);
    try { setSelectedTicket((await getSupportTicket(id)).ticket); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not load support thread."); }
  };
  const startTicketEmail = ticket => {
    setTicketEmailDraft({
      to: ticket.email,
      subject: `Re: ${ticket.subject}`.slice(0, 160),
      message: "",
    });
    setTicketComposeOpen(true);
  };
  const sendTicketEmail = async event => {
    event.preventDefault();
    setTicketEmailSending(true);
    try {
      await run(async () => {
        const response = await sendAdminEmail(ticketEmailDraft);
        setTicketComposeOpen(false);
        setTicketEmailDraft({ to: selectedTicket.email, subject: "", message: "" });
        return response.message || "Email sent.";
      });
    } finally {
      setTicketEmailSending(false);
    }
  };
  const saveResumeTemplate = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setResumeTemplateSaving(true);
    try {
      await run(async () => {
        await createAdminResumeTemplate(formData);
        form.reset();
        setResumeTemplateForm({ name: "", layout: "modern" });
        return "Resume template added.";
      });
    } finally {
      setResumeTemplateSaving(false);
    }
  };
  const removeResumeTemplate = id => run(async () => {
    setDeletingResumeTemplateId(id);
    try {
      const response = await deleteAdminResumeTemplate(id);
      return response.message || "Resume template deleted.";
    } finally {
      setDeletingResumeTemplateId("");
    }
  });
  const removePlan = id => run(async () => {
    setDeletingPlanId(id);
    try {
      const response = await deletePlan(id);
      setPlans(currentPlans => currentPlans.filter(plan => plan._id !== id));
      if (editPlanId === id) {
        setEditPlanId("");
        setPlanForm(createEmptyPlanForm());
      }
      return response.message || "Plan deleted.";
    } finally {
      setDeletingPlanId("");
    }
  });
  const accountPageCount = Math.max(1, Math.ceil(accountTotal / 25));
  const accountStart = accountTotal === 0 ? 0 : (accountPage - 1) * 25 + 1;
  const accountEnd = Math.min(accountPage * 25, accountTotal);
  const accountSearchControls = (
    <div className="admin-account-toolbar">
      <span>Showing {accountStart}–{accountEnd} of {accountTotal}</span>
      <form onSubmit={event => {
        event.preventDefault();
        setAccountSearch(accountSearchInput.trim());
        setAccountPage(1);
      }}>
        <input
          type="search"
          aria-label="Search accounts"
          placeholder="Search name, email or user ID"
          value={accountSearchInput}
          onChange={event => setAccountSearchInput(event.target.value)}
        />
        <button type="submit">Search</button>
        {(accountSearch || accountSearchInput) && (
          <button type="button" className="admin-account-clear" onClick={() => {
            setAccountSearch("");
            setAccountSearchInput("");
            setAccountPage(1);
          }}>Clear</button>
        )}
      </form>
    </div>
  );
  const accountPagination = (
    <div className="admin-account-pagination">
      <span>Page {accountPage} of {accountPageCount}</span>
      <div>
        <button type="button" disabled={accountPage <= 1} onClick={() => setAccountPage(page => Math.max(1, page - 1))}>Previous</button>
        <button type="button" disabled={accountPage >= accountPageCount} onClick={() => setAccountPage(page => Math.min(accountPageCount, page + 1))}>Next</button>
      </div>
    </div>
  );
  const filteredPayments = adminPayments.filter(payment => {
    const query = paymentSearch.trim().toLowerCase();
    if (!query) return true;
    return [
      payment._id,
      payment.user?._id,
      payment.user?.username,
      payment.user?.email,
      payment.plan?.name,
      payment.planName,
      payment.status,
      payment.currency,
    ].some(value => String(value || "").toLowerCase().includes(query));
  });
  const filteredTickets = tickets.filter(ticket => {
    const query = ticketSearch.trim().toLowerCase();
    if (!query) return true;
    return [ticket._id, ticket.name, ticket.email, ticket.subject, ticket.status]
      .some(value => String(value || "").toLowerCase().includes(query));
  });

  return (
    <main className="platform-page admin-page">
      <header className="platform-topbar"><Link to="/" className="admin-brand">Interview Studio <b>Admin</b></Link><nav className="admin-top-actions"><div className="admin-notification-wrap"><button type="button" className="admin-notification-button" onClick={() => setNotificationOpen(open => !open)} aria-label="Admin notifications"><FiBell />{adminUnread > 0 && <span>{adminUnread}</span>}</button>{notificationOpen && <div className="admin-notification-panel"><strong>Admin notifications</strong>{adminNotifications.length === 0 ? <p>No notifications yet.</p> : adminNotifications.map(item => <button key={item._id} className={item.readAt ? "" : "unread"} onClick={() => readAdminNotification(item)}><b>{item.title}</b><small>{item.body}</small><time>{new Date(item.createdAt).toLocaleString()}</time></button>)}</div>}</div><button type="button" onClick={returnToApp}>Back to app</button></nav></header>
      <section className="platform-section admin-section">
        <div className="admin-workspace-layout">
          <aside className="admin-sidebar-nav" aria-label="Admin navigation">
            <div className="admin-sidebar-user">
              <span className="admin-sidebar-avatar">{(user?.username || "A").slice(0, 1).toUpperCase()}</span>
              <span><strong>{user?.username || "Administrator"}</strong><small>{user?.email || "Admin workspace"}</small></span>
            </div>
            <span className="admin-nav-caption">WORKSPACE</span>
            <nav className="admin-tabs">
              {sections.map(({ slug, label, icon: Icon }) => (
                <Link
                  key={slug}
                  to={`/admin/${slug}`}
                  aria-current={active === label ? "page" : undefined}
                  className={active === label ? "selected" : ""}
                  onClick={() => {
                    setSelectedTicket(null);
                    setAccountEdit(null);
                    setAccountPage(1);
                    setAccountSearch("");
                    setAccountSearchInput("");
                  }}
                >
                  <Icon aria-hidden="true" /><span>{label}</span>
                </Link>
              ))}
            </nav>
            <div className="admin-sidebar-footer">
              <span><FiShield aria-hidden="true" /> Administrator access</span>
              <button type="button" onClick={returnToApp}>Return to app <span aria-hidden="true">↗</span></button>
              <button type="button" className="admin-sidebar-signout" onClick={signOut}><FiLogOut aria-hidden="true" /> Sign out</button>
            </div>
          </aside>
          <div className="admin-workspace-content">
        <div className="admin-page-heading">
          <div>
            <p className="platform-eyebrow">ADMINISTRATION</p>
            <h1>{active === "Overview" ? "Workspace overview" : active}</h1>
            <p>Manage your members, products, and platform settings.</p>
          </div>
          <span className="admin-secure-label"><FiShield aria-hidden="true" /> Secure admin workspace</span>
        </div>
        {error && <p className="platform-error" role="alert">{error}</p>}
        {notice && <p className="platform-success" role="status">{notice}</p>}
        {loading && <p role="status">Loading…</p>}
        {(active === "Users" || active === "Admins") && accountEdit && <form className="admin-user-edit-form" onSubmit={event => {
          event.preventDefault();
          run(async () => { await updateAdminUser(accountEdit._id, { username: accountEdit.username, email: accountEdit.email, role: accountEdit.role, isActive: accountEdit.isActive }); setAccountEdit(null); return "Account details updated."; });
        }}>
          <div className="admin-user-edit-heading"><div><h3>Edit account details</h3><p>Update the account name, email, role, and active status.</p></div><button type="button" className="table-action" onClick={() => setAccountEdit(null)}>Cancel</button></div>
          <div className="admin-user-edit-grid">
            <label>Username<input required minLength={2} maxLength={40} value={accountEdit.username} onChange={event=>setAccountEdit({...accountEdit,username:event.target.value})}/></label>
            <label>Email address<input required type="email" value={accountEdit.email} onChange={event=>setAccountEdit({...accountEdit,email:event.target.value})}/></label>
            <label>Role<select value={accountEdit.role} onChange={event=>setAccountEdit({...accountEdit,role:event.target.value})}><option value="user">Member</option><option value="admin">Administrator</option></select></label>
            <label className="admin-edit-check"><input type="checkbox" checked={!!accountEdit.isActive} onChange={event=>setAccountEdit({...accountEdit,isActive:event.target.checked})}/> Account active</label>
          </div><button type="submit">Update account</button>
        </form>}
        {active === "Overview" && <section className="admin-overview">
          <div className="admin-overview-grid">
            <article className="admin-overview-card"><span>Total members</span><strong>{totalUsers}</strong><small>Standard accounts</small></article>
            <article className="admin-overview-card"><span>Administrators</span><strong>{totalAdmins}</strong><small>Privileged accounts</small></article>
            <article className="admin-overview-card"><span>Credit plans</span><strong>{plans.length}</strong><small>Configured packages</small></article>
            <article className="admin-overview-card"><span>Payments</span><strong>{adminPayments.length}</strong><small>Recorded transactions</small></article>
          </div>
          <div className="admin-overview-panels">
            <section className="admin-panel admin-overview-welcome">
              <div className="admin-panel-heading"><div><h2>Quick access</h2><p>Go straight to the tools you use most.</p></div></div>
              <div className="admin-quick-links">
                {sections.filter(item => item.slug !== "overview").map(({ slug, label, icon: Icon }) => (
                  <Link key={slug} to={`/admin/${slug}`}><Icon aria-hidden="true" /><span>{label}</span><b aria-hidden="true">↗</b></Link>
                ))}
              </div>
            </section>
            <section className="admin-panel admin-overview-activity">
              <div className="admin-panel-heading"><div><h2>Workspace activity</h2><p>Latest activity at a glance.</p></div></div>
              <div className="admin-activity-list">
                <Link to="/admin/payments"><span className="admin-activity-icon"><FiCreditCard /></span><span><b>Payment records</b><small>{adminPayments.length} transactions recorded</small></span><strong>{adminPayments.length}</strong></Link>
                <Link to="/admin/support"><span className="admin-activity-icon"><FiInbox /></span><span><b>Contact inbox</b><small>{tickets.filter(ticket => ticket.status !== "closed").length} conversations need attention</small></span><strong>{tickets.filter(ticket => ticket.status !== "closed").length}</strong></Link>
                <Link to="/admin/announcements"><span className="admin-activity-icon"><FiBell /></span><span><b>Published announcements</b><small>{announcements.filter(item => item.active).length} currently visible</small></span><strong>{announcements.filter(item => item.active).length}</strong></Link>
              </div>
            </section>
          </div>
        </section>}

        {active === "Users" && <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Users</h2><p>{accountTotal} member accounts</p></div></div>
          <form className="admin-inline-form" onSubmit={event => {
            event.preventDefault();
            run(async () => {
              const response = await createAdminUser(userForm);
              setUserForm({ username: "", email: "" });
              return response.message;
            });
          }}>
            <input aria-label="Username" placeholder="Username" required minLength={2} maxLength={40} value={userForm.username} onChange={event => setUserForm({ ...userForm, username: event.target.value })} />
            <input aria-label="Email" placeholder="Email" type="email" required value={userForm.email} onChange={event => setUserForm({ ...userForm, email: event.target.value })} />
            <button type="submit">Create user</button>
          </form>
          {accountSearchControls}
          <div className="platform-table-wrap"><table><thead><tr><th>User</th><th>Role</th><th>Credits</th><th>Email verification</th><th>Active</th><th>Actions</th></tr></thead><tbody>
            {users.map(user => <tr key={user._id}>
              <td>{user.username}<small>{user.email}</small><small className="admin-record-id">ID: {user._id}</small></td>
              <td><select value={user.role} onChange={event => saveUserField(user._id, "role", event.target.value)}><option value="user">User</option><option value="admin">Admin</option></select></td>
              <td>{user.credits}</td>
              <td><span className={`admin-status-pill ${user.isEmailVerified ? "success" : "pending"}`}>{user.isEmailVerified ? "Verified" : "Pending"}</span></td>
              <td><input aria-label={`Active ${user.email}`} type="checkbox" checked={user.isActive} onChange={event => saveUserField(user._id, "isActive", event.target.checked)} /></td>
              <td className="admin-user-actions"><button type="button" className="table-action" onClick={() => composeEmailFor(user.email)}>Email</button><button type="button" className="table-action" onClick={() => setAccountEdit({ _id:user._id, username:user.username, email:user.email, role:user.role, isActive:!!user.isActive })}>Edit</button>
              {!user.isEmailVerified && <button type="button" className="table-action verify-action" onClick={() => sendVerificationEmail(user._id)}>Send verification</button>}
              <button type="button" className="table-action danger" onClick={() => {
                if (window.confirm(`Delete ${user.username}? This cannot be undone.`)) run(async () => { await deleteAdminUser(user._id); return "User deleted."; });
              }}>Delete</button></td>
            </tr>)}
            {!users.length && <tr><td colSpan="6">No users match this search.</td></tr>}
          </tbody></table></div>
          {accountPagination}
        </section>}

        {active === "Admins" && <section className="admin-panel admin-crud-panel">
          <div className="admin-panel-heading"><div><h2>Administrator accounts</h2><p>Manage trusted admins separately from standard members.</p></div><span className="admin-count">{accountTotal} admins</span></div>
          <form className="admin-inline-form" onSubmit={event => {
            event.preventDefault();
            run(async () => {
              const created = await createAdminUser({ ...adminForm, role: "admin" });
              setAdminForm({ username: "", email: "" });
              return created.message || "Admin account created.";
            });
          }}>
            <input aria-label="Admin display name" placeholder="Admin display name" required minLength={2} maxLength={40} value={adminForm.username} onChange={event => setAdminForm({ ...adminForm, username: event.target.value })} />
            <input aria-label="Admin email" placeholder="Admin email address" type="email" required value={adminForm.email} onChange={event => setAdminForm({ ...adminForm, email: event.target.value })} />
            <button type="submit">Create admin</button>
          </form>
          {accountSearchControls}
          <div className="platform-table-wrap"><table><thead><tr><th>Administrator</th><th>Verified</th><th>Account status</th><th>Actions</th></tr></thead><tbody>
            {users.filter(user => user.role === "admin").map(admin => <tr key={admin._id}>
              <td>{admin.username}<small>{admin.email}</small><small className="admin-record-id">ID: {admin._id}</small></td>
              <td>{admin.isEmailVerified ? "Verified" : "Pending verification"}</td>
              <td>{admin.isActive ? "Active" : "Disabled"}</td>
              <td className="admin-user-actions"><button type="button" className="table-action" onClick={() => composeEmailFor(admin.email)}>Email</button><button type="button" className="table-action" onClick={() => setAccountEdit({ _id:admin._id, username:admin.username, email:admin.email, role:admin.role, isActive:!!admin.isActive })}>Edit</button>{!admin.isEmailVerified && <button type="button" className="table-action verify-action" onClick={() => sendVerificationEmail(admin._id)}>Send verification</button>}<button type="button" className="table-action danger" onClick={() => {
                if (window.confirm(`Delete admin account ${admin.username}?`)) run(async () => { await deleteAdminUser(admin._id); return "Admin account deleted."; });
              }}>Delete</button></td>
            </tr>)}
            {!users.length && <tr><td colSpan="4">No administrators match this search.</td></tr>}
          </tbody></table></div>
          {accountPagination}
        </section>}

        {active === "Email" && <section className="admin-panel admin-email-panel">
          <div className="admin-panel-heading"><div><h2>Compose email</h2><p>Send a message to a member or administrator.</p></div></div>
          <form className="admin-email-form" onSubmit={event => {
            event.preventDefault();
            run(async () => {
              const response = await sendAdminEmail(emailForm);
              setEmailForm({ to: "", subject: "", message: "" });
              return response.message;
            });
          }}>
            <label>Recipient email<input type="email" autoComplete="email" required value={emailForm.to} onChange={event => setEmailForm({ ...emailForm, to: event.target.value })} placeholder="name@example.com" /></label>
            <label>Subject<input required maxLength={160} value={emailForm.subject} onChange={event => setEmailForm({ ...emailForm, subject: event.target.value })} placeholder="Message subject" /></label>
            <label>Message<textarea required maxLength={10000} rows={8} value={emailForm.message} onChange={event => setEmailForm({ ...emailForm, message: event.target.value })} placeholder="Write your message…" /></label>
            <button type="submit">Send email</button>
          </form>
        </section>}

        {active === "Exports" && <section className="admin-panel admin-export-panel">
          <div className="admin-panel-heading"><div><h2>Export account data</h2><p>Download an Excel workbook containing account details for members and administrators.</p></div></div>
          <div className="admin-export-card"><span className="admin-export-icon"><FiDownload aria-hidden="true" /></span><div><strong>Accounts workbook</strong><p>Includes user IDs, usernames, email addresses, roles, credits, account status, verification status, and creation dates.</p></div><button type="button" onClick={exportUsers} disabled={exporting}>{exporting ? "Preparing export…" : "Download Excel"}</button></div>
        </section>}

        {active === "Payments" && <section className="admin-panel admin-payments-panel">
          <div className="admin-panel-heading"><div><h2>Payment ledger</h2><p>Administrative payment records, separate from member account settings.</p></div><span className="admin-count">{adminPayments.length} records</span></div>
          <label className="admin-list-search">Search payments<input type="search" value={paymentSearch} onChange={event => setPaymentSearch(event.target.value)} placeholder="Search member, user ID, plan or payment ID" /></label>
          <div className="platform-table-wrap"><table><thead><tr><th>Member / User ID</th><th>Payment ID</th><th>Plan</th><th>Credits</th><th>Amount</th><th>Status</th><th>Payment date</th></tr></thead><tbody>
            {filteredPayments.map(payment => <tr key={payment._id}><td>{payment.user?.username || "Deleted account"}<small>{payment.user?.email || "Account removed"}</small><small className="admin-record-id">ID: {payment.user?._id || "Unavailable"}</small></td><td><small className="admin-record-id">{payment._id}</small></td><td>{payment.plan?.name || payment.planName || "Plan record"}</td><td>{payment.credits}</td><td>{(payment.currency || "INR").toUpperCase()} {(Number(payment.amountMinor || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td><td><span className="admin-payment-status">{payment.status || "paid"}</span></td><td>{new Date(payment.createdAt).toLocaleString()}</td></tr>)}
            {!filteredPayments.length && <tr><td colSpan="7">{adminPayments.length ? "No payments match this search." : "No payment records yet."}</td></tr>}
          </tbody></table></div>
        </section>}

        {active === "Plans" && <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>{editPlanId ? "Update credit plan" : "Create credit plan"}</h2><p>Set the plan details, price, and features shown to members.</p></div></div>
          <form className="admin-plan-form" onSubmit={event => {
            event.preventDefault();
            const price = Number(planForm.price);
            if (!Number.isFinite(price) || price < 0.5 || Math.abs(price * 100 - Math.round(price * 100)) > 1e-7) {
              setError("Enter a plan price of at least 0.50 with up to two decimal places.");
              return;
            }
            run(async () => {
              const { price: enteredPrice, ...planDetails } = planForm;
              const payload = { ...planDetails, credits: Number(planForm.credits), priceMinor: Math.round(Number(enteredPrice) * 100) };
              if (editPlanId) { await updatePlan(editPlanId, payload); setEditPlanId(""); setPlanForm(createEmptyPlanForm()); return "Plan updated."; }
              await createPlan(payload); setPlanForm(createEmptyPlanForm()); return "Plan created.";
            });
          }}>
            <div className="admin-plan-fields">
              <label>Plan name<input required maxLength={80} value={planForm.name} onChange={event => setPlanForm({ ...planForm, name: event.target.value })} placeholder="e.g. Starter" /></label>
              <label>Description<input maxLength={500} value={planForm.description} onChange={event => setPlanForm({ ...planForm, description: event.target.value })} placeholder="What this plan includes" /></label>
              <label>Credits<input aria-label="Credits" type="number" min="1" step="1" required value={planForm.credits} onChange={event => setPlanForm({ ...planForm, credits: event.target.value })} /></label>
              <label>Price ({planForm.currency.toUpperCase()})<input aria-label={`Price in ${planForm.currency.toUpperCase()}`} type="number" min="0.50" step="0.01" required value={planForm.price} onChange={event => setPlanForm({ ...planForm, price: event.target.value })} /></label>
              <label>Currency<select aria-label="Currency" value={planForm.currency} onChange={event => setPlanForm({ ...planForm, currency: event.target.value })}><option value="inr">INR</option><option value="usd">USD</option><option value="eur">EUR</option><option value="gbp">GBP</option></select></label>
            </div>
            <fieldset className="admin-plan-features"><legend>Unlocked features</legend>
              {[
                ["interview_report", "Interview reports"],
                ["resume_creation", "AI resume creation"],
                ["mock_interview", "AI mock interview (questions and evaluation)"],
              ].map(([key, label]) => <label key={key}><input type="checkbox" checked={planForm.features.includes(key)} onChange={event => setPlanForm({
                ...planForm,
                features: event.target.checked
                  ? [...planForm.features, key]
                  : planForm.features.filter(feature => feature !== key),
              })} />{label}</label>)}
            </fieldset>
            <p className="admin-plan-price-help">Enter the amount in {planForm.currency.toUpperCase()}. Prices are converted to the currency’s minor units for checkout.</p>
            <div className="admin-plan-actions"><button type="submit">{editPlanId ? "Update plan" : "Create plan"}</button>{editPlanId && <button type="button" className="platform-secondary-button" onClick={() => { setEditPlanId(""); setPlanForm(createEmptyPlanForm()); }}>Cancel edit</button>}</div>
          </form>
          <div className="platform-table-wrap"><table className="admin-plan-table"><thead><tr><th>Plan</th><th>Credits</th><th>Price</th><th>Status</th><th></th></tr></thead><tbody>
            {plans.map(plan => <tr key={plan._id}>
              <td>{plan.name}<small>{plan.description}</small><small>{(plan.features || []).join(", ")}</small></td><td>{plan.credits}</td><td>{formatPlanPrice(plan.priceMinor, plan.currency)}</td><td>{plan.active ? "Active" : "Disabled"}</td>
              <td>
                <button type="button" className="table-action" onClick={() => { setEditPlanId(plan._id); setPlanForm({ name:plan.name, description:plan.description || "", credits:String(plan.credits), price:(Number(plan.priceMinor) / 100).toFixed(2), currency:plan.currency || "inr", features:plan.features || [] }); }}>Edit details</button>
                <button type="button" className="table-action" onClick={() => run(async () => { await updatePlan(plan._id, { active: !plan.active }); return "Plan status updated."; })}>{plan.active ? "Disable" : "Enable"}</button>
                <button
                  type="button"
                  className="table-action danger"
                  disabled={Boolean(deletingPlanId)}
                  onClick={() => {
                    if (window.confirm(`Permanently delete ${plan.name}? This cannot be undone.`)) {
                      removePlan(plan._id);
                    }
                  }}
                >
                  {deletingPlanId === plan._id ? "Deleting…" : "Delete"}
                </button>
              </td>
            </tr>)}
          </tbody></table></div>
        </section>}

        {active === "Features" && <section className="admin-panel"><h2>Feature credit costs</h2><div className="admin-card-grid">
          {features.map(feature => <form className="admin-feature-card" key={`${feature.key}:${feature.credits}:${feature.enabled}`} onSubmit={event => {
            event.preventDefault();
            run(async () => { await updateAdminFeature(feature.key, { credits: Number(event.currentTarget.elements.credits.value), enabled: event.currentTarget.elements.enabled.checked }); return "Feature pricing saved."; });
          }}>
            <h3>{feature.label}</h3><label>Credits per use<input name="credits" type="number" min="0" max="10000" defaultValue={feature.credits} /></label>
            <label className="admin-check"><input name="enabled" type="checkbox" defaultChecked={feature.enabled} /> Enabled</label><button type="submit">Save cost</button>
          </form>)}
        </div></section>}

        {active === "Pages" && <section className="admin-panel admin-pages-editor">
          <div className="admin-panel-heading"><div><h2>Public page editor</h2><p>Choose one public page to update its title and content.</p></div></div>
          <div className="admin-page-selector" role="tablist">
            {[["about","About"],["terms","Terms & Conditions"],["privacy","Privacy Policy"]].map(([key,label]) => <button key={key} type="button" role="tab" aria-selected={pageSelection === key} className={pageSelection === key ? "selected" : ""} onClick={() => setPageSelection(key)}>{label}</button>)}
          </div>
          {pages.filter(page => page.key === pageSelection).map(page => <form className="admin-content-form admin-selected-page-form" key={`${page.key}:${page.updatedAt || page.title}`} onSubmit={event => {
            event.preventDefault();
            run(async () => { await updateAdminContent(page.key, { title: event.currentTarget.elements.title.value, body: event.currentTarget.elements.body.value }); return `${page.title} saved.`; });
          }}>
            <label>{page.key === "about" ? "About us" : page.key === "terms" ? "Terms and conditions" : "Privacy policy"}
              <input name="title" defaultValue={page.title} required maxLength={120} />
              <textarea name="body" defaultValue={page.body} required maxLength={30000} rows={9} />
            </label><button type="submit">Save {page.key === "about" ? "About" : page.key === "terms" ? "Terms" : "Privacy"} page</button>
          </form>)}
        </section>}

        {active === "Resume Templates" && <section className="admin-panel admin-resume-format-panel">
         <div className="admin-panel-heading"><div><h2>Resume templates</h2><p>Upload an image preview and choose the matching layout used in the editable resume and PDF.</p></div><span className="admin-count">{resumeTemplates.length} / 12 templates</span></div>
         <form className="admin-content-form admin-resume-template-form" onSubmit={saveResumeTemplate}>
           <label>Template name<input name="name" required maxLength={100} value={resumeTemplateForm.name} onChange={event => setResumeTemplateForm({ ...resumeTemplateForm, name: event.target.value })} placeholder="e.g. Modern blue" /></label>
           <label>PDF layout<select name="layout" value={resumeTemplateForm.layout} onChange={event => setResumeTemplateForm({ ...resumeTemplateForm, layout: event.target.value })}><option value="modern">Modern</option><option value="classic">Classic</option><option value="sidebar">Sidebar</option></select></label>
           <label>Template image<input name="image" type="file" accept="image/png,image/jpeg,image/webp" required /></label>
           <p className="admin-format-note">Use a PNG, JPEG, or WebP preview up to 1 MB. The selected layout is applied to the live resume and downloaded PDF.</p>
           <button type="submit" disabled={resumeTemplateSaving || resumeTemplates.length >= 12}>{resumeTemplateSaving ? "Uploading…" : "Add template"}</button>
         </form>
         <div className="admin-resume-template-list">
           {resumeTemplates.map(template => <article key={template._id}>
             <img src={template.previewImage} alt={`${template.name} template preview`} />
             <div><h3>{template.name}</h3><p>{template.layout} layout</p><button type="button" className="table-action danger" disabled={Boolean(deletingResumeTemplateId)} onClick={() => {
               if (window.confirm(`Delete the ${template.name} resume template?`)) removeResumeTemplate(template._id);
             }}>{deletingResumeTemplateId === template._id ? "Deleting…" : "Delete template"}</button></div>
           </article>)}
           {resumeTemplates.length === 0 && <p className="admin-format-note">No resume templates yet. Add an image template so members can choose a design.</p>}
         </div>
        </section>}

        {active === "Announcements" && <section className="admin-panel admin-announcements-panel">
          <div className="admin-panel-heading"><div><h2>Announcements</h2><p>Publish updates and important messages to member accounts.</p></div><span className="admin-count">{announcements.filter(item => item.active).length} published</span></div>
          <form className="admin-content-form" onSubmit={event => {
            event.preventDefault();
            run(async () => {
              await createAnnouncement(announcementForm);
              setAnnouncementForm({ title: "", body: "", active: true });
              return "Announcement published.";
            });
          }}>
            <label>Announcement title<input value={announcementForm.title} onChange={event => setAnnouncementForm({ ...announcementForm, title: event.target.value })} required maxLength={160} placeholder="e.g. New mock interview feature is live" /></label>
            <label>Message<textarea value={announcementForm.body} onChange={event => setAnnouncementForm({ ...announcementForm, body: event.target.value })} required maxLength={5000} rows={4} placeholder="Write the announcement for users…" /></label>
            <label className="admin-announcement-publish"><input type="checkbox" checked={announcementForm.active} onChange={event => setAnnouncementForm({ ...announcementForm, active: event.target.checked })} /> Publish immediately</label>
            <button type="submit">Create announcement</button>
          </form>
          <div className="admin-announcement-list">{announcements.map(item => <article key={item._id}>
            <div><h3>{item.title}</h3><p>{item.body}</p><small>{new Date(item.createdAt).toLocaleString()} · {item.active ? "Published" : "Draft"}</small></div>
            <div className="admin-announcement-actions"><button type="button" className="table-action" onClick={() => run(async () => { await updateAnnouncement(item._id, { active: !item.active }); return item.active ? "Announcement unpublished." : "Announcement published."; })}>{item.active ? "Unpublish" : "Publish"}</button><button type="button" className="table-action" onClick={() => { const title = window.prompt("Update announcement title:", item.title); if (title === null) return; const body = window.prompt("Update announcement message:", item.body); if (body === null) return; run(async () => { await updateAnnouncement(item._id, { title, body }); return "Announcement updated."; }); }}>Edit</button><button type="button" className="table-action danger" onClick={() => { if (window.confirm(`Delete announcement “${item.title}”?`)) run(async () => { await deleteAnnouncement(item._id); return "Announcement deleted."; }); }}>Delete</button></div>
          </article>)}{announcements.length === 0 && <p>No announcements created yet.</p>}</div>
        </section>}

        {(active === "Support" || active === "Contact Inbox") && <section className="admin-panel support-admin-panel">
          <div className="admin-panel-heading"><div><h2>Contact inbox</h2><p>Review incoming messages and reply directly to members.</p></div><span className="admin-count">{tickets.length} conversations</span></div>
          <label className="admin-list-search">Search conversations<input type="search" value={ticketSearch} onChange={event => setTicketSearch(event.target.value)} placeholder="Search name, email, subject or ticket ID" /></label>
          <div className="support-admin-layout"><div className="support-ticket-list">
            {filteredTickets.map(ticket => <button type="button" key={ticket._id} onClick={() => openTicket(ticket._id)} className={selectedTicket?._id === ticket._id ? "selected" : ""}>
              <span className="support-ticket-topline"><strong>{ticket.subject}</strong><span className={`support-ticket-status ${ticket.status}`}>{ticket.status.replace("-", " ")}</span></span>
              <span>{ticket.name}</span><small>{ticket.email}</small><small className="admin-record-id">Ticket ID: {ticket._id}</small>
              <small>{ticket.messages?.[ticket.messages.length - 1]?.body || "No message content"}</small>
            </button>)}
            {!filteredTickets.length && <div className="support-empty-list"><FiInbox aria-hidden="true" /><strong>{tickets.length ? "No matching conversations" : "Your inbox is clear"}</strong><p>{tickets.length ? "Try a different name, email, subject, or ticket ID." : "New contact messages will appear here."}</p></div>}
          </div>
          {selectedTicket && <div className="support-thread">
            <div className="admin-panel-heading"><div><h3>{selectedTicket.subject}</h3><p>{selectedTicket.name} · {selectedTicket.email}</p><small className="admin-record-id">Ticket ID: {selectedTicket._id}</small></div>
              <div className="support-thread-actions"><button type="button" className="platform-secondary-button" onClick={() => startTicketEmail(selectedTicket)}><FiMail aria-hidden="true" /> Compose email</button><select aria-label="Ticket status" value={selectedTicket.status} onChange={event => run(async () => { const response = await updateSupportTicket(selectedTicket._id, event.target.value); setSelectedTicket({ ...selectedTicket, status: response.ticket.status }); return "Ticket status updated."; })}>
                <option value="open">Open</option><option value="in-progress">In progress</option><option value="closed">Closed</option>
              </select></div>
            </div>
            {ticketComposeOpen && <form className="support-compose-form" onSubmit={sendTicketEmail}>
              <div className="support-compose-heading"><strong>Compose new email</strong><button type="button" onClick={() => setTicketComposeOpen(false)}>Cancel</button></div>
              <label>To<input type="email" required maxLength={254} value={ticketEmailDraft.to} onChange={event => setTicketEmailDraft({ ...ticketEmailDraft, to: event.target.value })} /></label>
              <label>Subject<input required maxLength={160} value={ticketEmailDraft.subject} onChange={event => setTicketEmailDraft({ ...ticketEmailDraft, subject: event.target.value })} /></label>
              <label>Message<textarea required maxLength={10000} rows={5} value={ticketEmailDraft.message} onChange={event => setTicketEmailDraft({ ...ticketEmailDraft, message: event.target.value })} placeholder="Write a new email to this contact…" /></label>
              <button type="submit" disabled={ticketEmailSending}>{ticketEmailSending ? "Sending…" : "Send email"}</button>
            </form>}
            <div className="support-messages">{selectedTicket.messages?.map(message => <article key={message._id} className={message.sender}><small>{message.name || message.sender} · {new Date(message.createdAt).toLocaleString()}</small><p>{message.body}</p></article>)}</div>
            <form onSubmit={event => {
              event.preventDefault();
              run(async () => {
                const result = await replyToSupportTicket(selectedTicket._id, reply);
                setSelectedTicket(result.ticket);
                setReply("");
                return "Reply emailed to the user.";
              });
            }}>
              <textarea required maxLength={5000} rows={4} value={reply} onChange={event => setReply(event.target.value)} placeholder="Write an email reply…" />
              <button type="submit">Send reply</button>
            </form>
          </div>}
          {!selectedTicket && tickets.length > 0 && <div className="support-empty-thread"><FiMail aria-hidden="true" /><h3>Choose a conversation</h3><p>Select a message to review its details and reply.</p></div>}
          </div>
        </section>}
          </div>
        </div>
      </section>
    </main>
  );
}
