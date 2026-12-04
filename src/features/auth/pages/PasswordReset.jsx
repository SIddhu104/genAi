import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { requestPasswordResetfunc, resetPasswordfunc } from "../services/auth.api.js";
import "../auth.form.scss";

export default function PasswordReset() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (token && password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = token
        ? await resetPasswordfunc(token, password)
        : await requestPasswordResetfunc(email.trim());
      setMessage(response.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not complete the password reset request.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="form-container">
        <h1>{token ? "Choose a new password" : "Reset your password"}</h1>
        <p>{token ? "Use a strong password you have not used here before." : "We’ll email you a secure, time-limited reset link if the account exists."}</p>
        {error && <p role="alert" className="auth-error">{error}</p>}
        {message && <p role="status" className="auth-notice">{message}</p>}
        {!message ? (
          <form onSubmit={submit}>
            {token ? (
              <>
                <div className="input-group">
                  <label htmlFor="new-password">New password</label>
                  <input id="new-password" type="password" minLength={8} maxLength={128} autoComplete="new-password" required value={password} onChange={event => setPassword(event.target.value)} />
                </div>
                <div className="input-group">
                  <label htmlFor="confirm-password">Confirm password</label>
                  <input id="confirm-password" type="password" minLength={8} maxLength={128} autoComplete="new-password" required value={confirmation} onChange={event => setConfirmation(event.target.value)} />
                </div>
              </>
            ) : (
              <div className="input-group">
                <label htmlFor="reset-email">Account email</label>
                <input id="reset-email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} />
              </div>
            )}
            <button type="submit" className="button primary-button" disabled={busy}>
              {busy ? "Please wait…" : token ? "Update password" : "Send reset link"}
            </button>
          </form>
        ) : null}
        <p><Link to="/login">Back to login</Link></p>
      </div>
    </main>
  );
}
