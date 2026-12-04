import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPublicPage } from "../../../shared/platform.api.js";
import "./platform.scss";

const pageLabels = { about: "About", terms: "Terms & Conditions", privacy: "Privacy Policy" };

export default function PublicPage() {
  const { pageKey } = useParams();
  const [result, setResult] = useState({ key: "", content: null, error: "" });
  useEffect(() => {
    let active = true;
    getPublicPage(pageKey)
      .then(data => { if (active) setResult({ key: pageKey, content: data.content, error: "" }); })
      .catch(requestError => {
        if (active) setResult({ key: pageKey, content: null, error: requestError.response?.data?.message || "Could not load this page." });
      });
    return () => { active = false; };
  }, [pageKey]);
  const currentResult = result.key === pageKey ? result : null;

  return (
    <main className="platform-page">
      <header className="platform-topbar">
        <Link to="/">Interview Studio</Link>
        <nav aria-label="Site pages">
          {Object.entries(pageLabels).map(([key, label]) => <Link key={key} to={`/pages/${key}`}>{label}</Link>)}
          <Link to="/contact">Contact</Link>
        </nav>
      </header>
      <article className="public-content-card">
        {currentResult?.error ? <p className="platform-error" role="alert">{currentResult.error}</p> : currentResult?.content ? (
          <>
            <p className="platform-eyebrow">INTERVIEW STUDIO</p>
            <h1>{currentResult.content.title}</h1>
            <div className="public-content-body">{currentResult.content.body}</div>
          </>
        ) : <p role="status">Loading page…</p>}
      </article>
    </main>
  );
}
