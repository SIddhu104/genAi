import { useEffect } from "react";
import { Link, useRouteError } from "react-router-dom";

export default function RouteError() {
  const error = useRouteError();

  useEffect(() => {
    console.error("Page route failed:", error);
  }, [error]);

  return (
    <main className="route-error">
      <div>
        <p>Something went wrong</p>
        <h1>This page couldn’t load.</h1>
        <span>Try again, or return to your dashboard.</span>
        <div className="route-error-actions">
          <button type="button" onClick={() => window.location.reload()}>Reload page</button>
          <Link to="/">Go to dashboard</Link>
        </div>
      </div>
    </main>
  );
}
