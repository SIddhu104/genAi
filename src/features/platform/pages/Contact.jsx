import { useState } from "react";
import { Link } from "react-router-dom";
import { submitContact } from "../../../shared/platform.api.js";
import "./platform.scss";

export default function Contact() {
  const [fields, setFields] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const update = event => setFields(current => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await submitContact(fields);
      setNotice(result.message);
      setFields({ name: "", email: "", subject: "", message: "" });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not send your message.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="platform-page">
      <header className="platform-topbar"><Link to="/">Interview Studio</Link><nav><Link to="/pages/about">About</Link><Link to="/login">Login</Link></nav></header>
      <section className="platform-form-card">
        <p className="platform-eyebrow">WE’RE HERE TO HELP</p>
        <h1>Contact our team</h1>
        <p>Send us a message. We’ll reply to the email address you provide.</p>
        {error && <p className="platform-error" role="alert">{error}</p>}
        {notice && <p className="platform-success" role="status">{notice}</p>}
        <form onSubmit={submit}>
          <label>Name<input name="name" required maxLength={100} value={fields.name} onChange={update} /></label>
          <label>Email<input name="email" type="email" required maxLength={254} value={fields.email} onChange={update} /></label>
          <label>Subject<input name="subject" required maxLength={160} value={fields.subject} onChange={update} /></label>
          <label>Message<textarea name="message" required maxLength={5000} rows={7} value={fields.message} onChange={update} /></label>
          <button type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
        </form>
      </section>
    </main>
  );
}
