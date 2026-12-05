import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/Hooks/useAuth.js";
import { checkoutPlan, getCredits, getPayments, getPlans } from "../../../shared/platform.api.js";
import "./platform.scss";

const money = (minor, currency) => new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: String(currency || "inr").toUpperCase(),
}).format(Number(minor || 0) / 100);

export default function Billing() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [plans, setPlans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [credits, setCredits] = useState(user?.credits || 0);
  const [busyPlan, setBusyPlan] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const [planData, paymentData, creditData] = await Promise.all([getPlans(), getPayments(), getCredits()]);
      setPlans(planData.plans || []);
      setPayments(paymentData.payments || []);
      setCredits(creditData.credits || 0);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load billing information.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => { if (active) load(); });
    return () => { active = false; };
  }, [load]);
  const buyPlan = async planId => {
    setError("");
    setBusyPlan(planId);
    try {
      const response = await checkoutPlan(planId);
      window.location.assign(response.url);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not start checkout.");
      setBusyPlan("");
    }
  };
  const checkoutNotice = params.get("checkout") === "success"
    ? "Payment is processing. Credits will appear after Stripe confirms payment."
    : params.get("checkout") === "cancelled" ? "Checkout was cancelled; no payment was made." : "";

  return (
    <main className="platform-page">
      <header className="platform-topbar">
        <Link to="/">Interview Studio</Link>
        <nav><Link to="/profile">Profile</Link><Link to="/contact">Contact</Link></nav>
      </header>
      <section className="platform-section">
        <p className="platform-eyebrow">CREDITS &amp; PAYMENTS</p>
        <h1>Power your preparation</h1>
        <p>{user?.role === "admin" ? <strong className="admin-free-access">Administrator access · All AI features are free and unlimited for your account.</strong> : <>Current balance: <strong>{credits} credits</strong></>}</p>
        {error && <p className="platform-error" role="alert">{error}</p>}
        {(notice || checkoutNotice) && <p className="platform-success" role="status">{notice || checkoutNotice}</p>}
        {user?.role !== "admin" && <div className="platform-plan-grid">
          {plans.map(plan => (
            <article className="platform-plan-card" key={plan._id}>
              <h2>{plan.name}</h2>
              <p>{plan.description}</p>
              <strong>{plan.credits} credits</strong>
              <small>Unlocks: {(plan.features || []).map(key => ({
                interview_report: "Interview reports",
                resume_creation: "AI resume creation",
                mock_interview: "Mock interview generation",
                mock_evaluation: "Mock interview evaluation",
              }[key] || key)).join(", ")}</small>
              <span>{money(plan.priceMinor, plan.currency)}</span>
              <button type="button" disabled={Boolean(busyPlan)} onClick={() => buyPlan(plan._id)}>
                {busyPlan === plan._id ? "Opening checkout…" : "Buy credits"}
              </button>
            </article>
          ))}
          {!plans.length && <p>No credit plans are available yet.</p>}
        </div>}
        {user?.role !== "admin" && <h2 className="platform-subheading">Payment history</h2>}
        {user?.role !== "admin" && <div className="platform-table-wrap">
          <table><thead><tr><th>Date</th><th>Credits</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>{payments.map(payment => <tr key={payment._id}>
              <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
              <td>{payment.credits}</td>
              <td>{money(payment.amountMinor, payment.currency)}</td>
              <td>{payment.status}</td>
            </tr>)}
              {!payments.length && <tr><td colSpan="4">No payments yet.</td></tr>}
            </tbody>
          </table>
        </div>}
      </section>
    </main>
  );
}
