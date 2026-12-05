import { useState } from "react";
import { FiArrowUpRight, FiCheckCircle, FiClock, FiMail, FiMessageSquare } from "react-icons/fi";
import { useAuth } from "../../auth/Hooks/useAuth.js";
import { submitContact } from "../../../shared/platform.api.js";
import "./platform.scss";

export default function Contact() {
  const { user } = useAuth();
  const [fields, setFields] = useState({ name: user?.username || "", email: user?.email || "", subject: "", message: "" });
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
      setFields(current => ({ ...current, subject: "", message: "" }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not send your message.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="platform-page contact-page">
      <div className="contact-layout">
        <section className="contact-intro">
          <p className="platform-eyebrow"><FiMessageSquare aria-hidden="true" /> SUPPORT</p>
          <h1>Let’s get you the right help.</h1>
          <p className="contact-lead">Tell us what you’re working on or where you got stuck. Your message goes straight to our support inbox.</p>
          <div className="contact-guidance">
            <article><span><FiMail aria-hidden="true" /></span><div><h2>One clear conversation</h2><p>We’ll follow up at the email address you provide, so include one you can access.</p></div></article>
            <article><span><FiClock aria-hidden="true" /></span><div><h2>Help us investigate</h2><p>Include the page you were using and any helpful details. Never send your password or payment card information.</p></div></article>
          </div>
          <div className="contact-note"><FiCheckCircle aria-hidden="true" /><span>Messages are linked to your account for support follow-up.</span></div>
        </section>

        <section className="contact-form-card">
          <div className="contact-form-heading"><div><p className="platform-eyebrow">SEND A MESSAGE</p><h2>How can we help?</h2></div><span className="contact-form-icon"><FiArrowUpRight aria-hidden="true" /></span></div>
          <p className="contact-form-description">Share a few details and our team will take it from there.</p>
          {error && <p className="platform-error" role="alert">{error}</p>}
          {notice && <p className="platform-success" role="status">{notice}</p>}
          <form onSubmit={submit}>
            <div className="contact-form-row">
              <label>Name<input name="name" autoComplete="name" required maxLength={100} value={fields.name} onChange={update} /></label>
              <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} value={fields.email} onChange={update} /></label>
            </div>
            <label>Subject<input name="subject" required maxLength={160} value={fields.subject} onChange={update} placeholder="What do you need help with?" /></label>
            <label>Message<textarea name="message" required maxLength={5000} rows={6} value={fields.message} onChange={update} placeholder="Describe the issue or question. Please do not include passwords or sensitive payment details." /></label>
            <div className="contact-submit-row"><span>Your message is sent securely to the support inbox.</span><button type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}<FiArrowUpRight aria-hidden="true" /></button></div>
          </form>
        </section>
      </div>
    </main>
  );
}
