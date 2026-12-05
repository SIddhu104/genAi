import { useCallback, useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/Hooks/useAuth.js";
import { checkoutPlan, getCredits, getPayments, getPlans } from "../../../shared/platform.api.js";
import "./platform.scss";

const money = (minor, currency) => new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: String(currency || "inr").toUpperCase(),
}).format(Number(minor || 0) / 100);

export default function Billing() {
  const { user } = useAuth();
  const location = useLocation();
  const [params] = useSearchParams();
  const [plans, setPlans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentSearch, setPaymentSearch] = useState("");
  const [credits, setCredits] = useState(user?.credits || 0);
  const [busyPlan, setBusyPlan] = useState("");
  const [error, setError] = useState(location.state?.creditMessage || "");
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
  const filteredPayments = payments.filter(payment => [
    payment._id,
    payment.status,
    payment.credits,
    payment.amountMinor,
    payment.currency,
    payment.createdAt,
    user?._id,
  ].some(value => String(value || "").toLowerCase().includes(paymentSearch.trim().toLowerCase())));

  return (
    <main className="platform-page">
      <section className="platform-section">
        <p className="platform-eyebrow">CREDITS &amp; PAYMENTS</p>
        <h1>Power your preparation</h1>
        <p>Current balance: <strong>{credits} credits</strong></p>
        {error && <p className="platform-error" role="alert">{error}</p>}
        {(notice || checkoutNotice) && <p className="platform-success" role="status">{notice || checkoutNotice}</p>}
        <div className="platform-plan-grid">
          {plans.map((plan, index) => {
            const featureLabels = (plan.features || []).map(key => ({
              interview_report: "Interview reports",
              resume_creation: "AI resume creation",
              mock_interview: "AI mock interview (questions and evaluation)",
              mock_evaluation: "Mock interview evaluation (included with mock interview)",
            }[key] || key));
            return (
              <article className={`platform-plan-card ${index === 1 ? "featured" : ""}`} key={plan._id}>
                <div className="platform-plan-card-heading">
                  <span className="platform-plan-kicker">{index === 1 ? "POPULAR CHOICE" : "CREDIT PACKAGE"}</span>
                  <h2>{plan.name}</h2>
                  <p>{plan.description || "Credits for focused interview preparation."}</p>
                </div>
                <div className="platform-plan-price">
                  <strong>{money(plan.priceMinor, plan.currency)}</strong>
                  <span>one-time payment</span>
                </div>
                <div className="platform-plan-credit-count"><b>{plan.credits}</b><span>credits included</span></div>
                <div className="platform-plan-benefits">
                  <strong>Included features</strong>
                  <ul>{featureLabels.map(label => <li key={label}><span aria-hidden="true">✓</span>{label}</li>)}</ul>
                </div>
                <button type="button" disabled={Boolean(busyPlan)} onClick={() => buyPlan(plan._id)}>
                  {busyPlan === plan._id ? "Opening checkout…" : "Choose plan"}
                </button>
              </article>
            );
          })}
          {!plans.length && <div className="platform-plan-empty"><strong>No plans available</strong><p>Credit packages will appear here when the administrator publishes them.</p></div>}
        </div>
        <h2 className="platform-subheading">Payment history</h2>
        <label className="platform-payment-search">Search payment history
          <input type="search" value={paymentSearch} onChange={event => setPaymentSearch(event.target.value)} placeholder="Search payment ID, status, credits, or date" />
        </label>
        <div className="platform-table-wrap">
          <table><thead><tr><th>Payment ID</th><th>Date</th><th>Credits</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>{filteredPayments.map(payment => <tr key={payment._id}>
              <td><small>{payment._id}</small></td>
              <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
              <td>{payment.credits}</td>
              <td>{money(payment.amountMinor, payment.currency)}</td>
              <td>{payment.status}</td>
            </tr>)}
              {!filteredPayments.length && <tr><td colSpan="5">{payments.length ? "No payments match this search." : "No payments yet."}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
