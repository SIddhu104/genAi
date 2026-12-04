import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  createAdminUser, createPlan, deleteAdminUser, disablePlan, exportAdminUsers,
  getAdminContent, getAdminFeatures, getAdminPlans, getAdminUsers, getSupportTicket,
  getSupportTickets, replyToSupportTicket, updateAdminContent, updateAdminFeature,
  updateAdminUser, updatePlan, updateSupportTicket, adjustUserCredits, sendAdminEmail,
} from "../../../shared/platform.api.js";
import "./platform.scss";

const sections = ["Users", "Plans", "Features", "Pages", "Support"];
const pageKeys = ["about", "terms", "privacy"];

export default function Admin() {
  const [active, setActive] = useState("Users");
  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [features, setFeatures] = useState([]);
  const [pages, setPages] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [reply, setReply] = useState("");
  const [userForm, setUserForm] = useState({ username: "", email: "" });
  const [emailForm, setEmailForm] = useState({ to: "", subject: "", message: "" });
  const [planForm, setPlanForm] = useState({
    name: "",
    description: "",
    credits: 100,
    priceMinor: 9900,
    currency: "inr",
    features: ["interview_report", "resume_creation", "mock_interview", "mock_evaluation"],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadUsers = useCallback(async () => setUsers((await getAdminUsers()).users || []), []);
  const loadPlans = useCallback(async () => setPlans((await getAdminPlans()).plans || []), []);
  const loadFeatures = useCallback(async () => setFeatures((await getAdminFeatures()).features || []), []);
  const loadPages = useCallback(async () => setPages((await getAdminContent()).content || []), []);
  const loadTickets = useCallback(async () => setTickets((await getSupportTickets()).tickets || []), []);

  const loadActive = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (active === "Users") await loadUsers();
      if (active === "Plans") await loadPlans();
      if (active === "Features") await loadFeatures();
      if (active === "Pages") await loadPages();
      if (active === "Support") await loadTickets();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load admin data.");
    } finally {
      setLoading(false);
    }
  }, [active, loadUsers, loadPlans, loadFeatures, loadPages, loadTickets]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => { if (active) loadActive(); });
    return () => { active = false; };
  }, [loadActive]);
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
    try {
      const blob = await exportAdminUsers();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "users.xlsx";
      link.click();
      URL.revokeObjectURL(url);
    } catch (requestError) { setError(requestError.response?.data?.message || "Could not export users."); }
  };
  const openTicket = async id => {
    try { setSelectedTicket((await getSupportTicket(id)).ticket); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not load support thread."); }
  };

  return (
    <main className="platform-page admin-page">
      <header className="platform-topbar"><Link to="/">Interview Studio Admin</Link><nav><Link to="/">Back to app</Link></nav></header>
      <section className="platform-section">
        <p className="platform-eyebrow">ADMINISTRATION</p>
        <h1>Control center</h1>
        <div className="admin-tabs" role="tablist">
          {sections.map(section => <button key={section} type="button" className={active === section ? "selected" : ""} onClick={() => { setActive(section); setSelectedTicket(null); }}>{section}</button>)}
        </div>
        {error && <p className="platform-error" role="alert">{error}</p>}
        {notice && <p className="platform-success" role="status">{notice}</p>}
        {loading && <p role="status">Loading…</p>}

        {active === "Users" && <section className="admin-panel">
          <div className="admin-panel-heading"><h2>Users</h2><button type="button" className="platform-secondary-button" onClick={exportUsers}>Export Excel</button></div>
          <form className="admin-content-form" onSubmit={event => {
            event.preventDefault();
            run(async () => {
              const response = await sendAdminEmail(emailForm);
              setEmailForm({ to: "", subject: "", message: "" });
              return response.message;
            });
          }}>
            <h3>Compose email</h3>
            <input aria-label="Email recipient" type="email" placeholder="Recipient email" required value={emailForm.to} onChange={event => setEmailForm({ ...emailForm, to: event.target.value })} />
            <input aria-label="Email subject" placeholder="Subject" required maxLength={160} value={emailForm.subject} onChange={event => setEmailForm({ ...emailForm, subject: event.target.value })} />
            <textarea aria-label="Email message" placeholder="Write your email…" required maxLength={10000} rows={5} value={emailForm.message} onChange={event => setEmailForm({ ...emailForm, message: event.target.value })} />
            <button type="submit">Send email</button>
          </form>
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
          <div className="platform-table-wrap"><table><thead><tr><th>User</th><th>Role</th><th>Credits</th><th>Verified</th><th>Active</th><th>Actions</th></tr></thead><tbody>
            {users.map(user => <tr key={user._id}>
              <td>{user.username}<small>{user.email}</small></td>
              <td><select value={user.role} onChange={event => saveUserField(user._id, "role", event.target.value)}><option value="user">User</option><option value="admin">Admin</option></select></td>
              <td>{user.credits} <button type="button" className="table-action" onClick={() => {
                const amount = Number(window.prompt("Credit adjustment (negative to remove):"));
                if (Number.isInteger(amount) && amount !== 0) run(async () => { await adjustUserCredits(user._id, { amount }); return "Credits adjusted."; });
              }}>Adjust</button></td>
              <td><input aria-label={`Verified ${user.email}`} type="checkbox" checked={user.isEmailVerified} onChange={event => saveUserField(user._id, "isEmailVerified", event.target.checked)} /></td>
              <td><input aria-label={`Active ${user.email}`} type="checkbox" checked={user.isActive} onChange={event => saveUserField(user._id, "isActive", event.target.checked)} /></td>
              <td><button type="button" className="table-action" onClick={() => {
                const username = window.prompt("Update username:", user.username);
                if (username === null) return;
                const email = window.prompt("Update email:", user.email);
                if (email === null) return;
                run(async () => { await updateAdminUser(user._id, { username, email }); return "User details updated."; });
              }}>Edit</button> <button type="button" className="table-action danger" onClick={() => {
                if (window.confirm(`Delete ${user.username}? This cannot be undone.`)) run(async () => { await deleteAdminUser(user._id); return "User deleted."; });
              }}>Delete</button></td>
            </tr>)}
          </tbody></table></div>
        </section>}

        {active === "Plans" && <section className="admin-panel">
          <h2>Credit plans</h2>
          <form className="admin-inline-form" onSubmit={event => {
            event.preventDefault();
            run(async () => { await createPlan({ ...planForm, credits: Number(planForm.credits), priceMinor: Number(planForm.priceMinor) }); return "Plan created."; });
          }}>
            <input placeholder="Plan name" required maxLength={80} value={planForm.name} onChange={event => setPlanForm({ ...planForm, name: event.target.value })} />
            <input placeholder="Description" maxLength={500} value={planForm.description} onChange={event => setPlanForm({ ...planForm, description: event.target.value })} />
            <input aria-label="Credits" type="number" min="1" required value={planForm.credits} onChange={event => setPlanForm({ ...planForm, credits: event.target.value })} />
            <input aria-label="Price in paise" type="number" min="50" required value={planForm.priceMinor} onChange={event => setPlanForm({ ...planForm, priceMinor: event.target.value })} />
            <select aria-label="Currency" value={planForm.currency} onChange={event => setPlanForm({ ...planForm, currency: event.target.value })}><option value="inr">INR</option><option value="usd">USD</option><option value="eur">EUR</option><option value="gbp">GBP</option></select>
            <fieldset className="admin-plan-features"><legend>Unlocked features</legend>
              {[
                ["interview_report", "Interview reports"],
                ["resume_creation", "AI resume creation"],
                ["mock_interview", "Mock interview generation"],
                ["mock_evaluation", "Mock interview evaluation"],
              ].map(([key, label]) => <label key={key}><input type="checkbox" checked={planForm.features.includes(key)} onChange={event => setPlanForm({
                ...planForm,
                features: event.target.checked
                  ? [...planForm.features, key]
                  : planForm.features.filter(feature => feature !== key),
              })} />{label}</label>)}
            </fieldset>
            <button type="submit">Add plan</button>
          </form>
          <div className="platform-table-wrap"><table><thead><tr><th>Plan</th><th>Credits</th><th>Price (minor units)</th><th>Currency</th><th>Status</th><th></th></tr></thead><tbody>
            {plans.map(plan => <tr key={plan._id}>
              <td>{plan.name}<small>{plan.description}</small><small>{(plan.features || []).join(", ")}</small></td><td>{plan.credits}</td><td>{plan.priceMinor}</td><td>{plan.currency.toUpperCase()}</td><td>{plan.active ? "Active" : "Disabled"}</td>
              <td>
                <button type="button" className="table-action" onClick={() => {
                  const name = window.prompt("Plan name:", plan.name);
                  if (name === null) return;
                  const credits = Number(window.prompt("Credits:", String(plan.credits)));
                  const priceMinor = Number(window.prompt("Price in minor currency units:", String(plan.priceMinor)));
                  if (name.trim() && Number.isInteger(credits) && Number.isInteger(priceMinor)) {
                    run(async () => { await updatePlan(plan._id, { name, credits, priceMinor }); return "Plan updated."; });
                  }
                }}>Edit</button>
                <button type="button" className="table-action" onClick={() => run(async () => { await updatePlan(plan._id, { active: !plan.active }); return "Plan updated."; })}>{plan.active ? "Disable" : "Enable"}</button>
              </td>
            </tr>)}
          </tbody></table></div>
        </section>}

        {active === "Features" && <section className="admin-panel"><h2>Feature credit costs</h2><div className="admin-card-grid">
          {features.map(feature => <form className="admin-feature-card" key={feature.key} onSubmit={event => {
            event.preventDefault();
            run(async () => { await updateAdminFeature(feature.key, { credits: Number(event.currentTarget.elements.credits.value), enabled: event.currentTarget.elements.enabled.checked }); return "Feature pricing saved."; });
          }}>
            <h3>{feature.label}</h3><label>Credits per use<input name="credits" type="number" min="0" max="10000" defaultValue={feature.credits} /></label>
            <label className="admin-check"><input name="enabled" type="checkbox" defaultChecked={feature.enabled} /> Enabled</label><button type="submit">Save cost</button>
          </form>)}
        </div></section>}

        {active === "Pages" && <section className="admin-panel"><h2>Public pages</h2>
          {pages.filter(page => pageKeys.includes(page.key)).map(page => <form className="admin-content-form" key={page.key} onSubmit={event => {
            event.preventDefault();
            run(async () => { await updateAdminContent(page.key, { title: event.currentTarget.elements.title.value, body: event.currentTarget.elements.body.value }); return `${page.title} saved.`; });
          }}>
            <label>{page.key === "about" ? "About us" : page.key === "terms" ? "Terms and conditions" : "Privacy policy"}
              <input name="title" defaultValue={page.title} required maxLength={120} />
              <textarea name="body" defaultValue={page.body} required maxLength={30000} rows={8} />
            </label><button type="submit">Save page</button>
          </form>)}
        </section>}

        {active === "Support" && <section className="admin-panel">
          <h2>Support inbox</h2>
          <div className="support-admin-layout"><div className="support-ticket-list">
            {tickets.map(ticket => <button type="button" key={ticket._id} onClick={() => openTicket(ticket._id)} className={selectedTicket?._id === ticket._id ? "selected" : ""}>
              <strong>{ticket.subject}</strong><span>{ticket.name} · {ticket.status}</span><small>{ticket.email}</small>
            </button>)}
            {!tickets.length && <p>No messages yet.</p>}
          </div>
          {selectedTicket && <div className="support-thread">
            <div className="admin-panel-heading"><div><h3>{selectedTicket.subject}</h3><p>{selectedTicket.name} · {selectedTicket.email}</p></div>
              <select aria-label="Ticket status" value={selectedTicket.status} onChange={event => run(async () => { const response = await updateSupportTicket(selectedTicket._id, event.target.value); setSelectedTicket({ ...selectedTicket, status: response.ticket.status }); return "Ticket status updated."; })}>
                <option value="open">Open</option><option value="in-progress">In progress</option><option value="closed">Closed</option>
              </select>
            </div>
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
          </div>
        </section>}
      </section>
    </main>
  );
}
