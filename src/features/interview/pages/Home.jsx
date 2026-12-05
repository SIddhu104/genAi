import { useEffect, useState } from "react";
import "../style/home.scss";
import { Link, useNavigate } from "react-router-dom";
import { getAnnouncements } from "../../../shared/platform.api.js";

const Home = () => {
  const [announcements, setAnnouncements] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    getAnnouncements().then(data => { if (mounted) setAnnouncements(data.announcements || []); }).catch(() => {});
    return () => { mounted = false; };
  }, []);

  return (
    <main className="home">
      <section className="studio-hero" aria-labelledby="studio-hero-title">
        <div className="studio-hero-copy">
          <span className="studio-kicker">INTERVIEW STUDIO / AI CAREER WORKSPACE</span>
          <h2 id="studio-hero-title">Prepare. Practice.<br/><em>Own the interview.</em></h2>
          <p>Practice with an AI interviewer and turn every session into measurable progress.</p>
          <div className="studio-hero-actions">
            <button type="button" className="studio-ghost" onClick={() => navigate("/mock-interview")}>Start AI mock interview</button>
          </div>
          <div className="studio-proof"><span><b>01</b> Build confidence</span><span><b>02</b> Live practice</span><span><b>03</b> Actionable feedback</span></div>
        </div>
        <div className="studio-hero-visual" aria-hidden="true">
          <div className="studio-orbit orbit-one"></div><div className="studio-orbit orbit-two"></div>
          <div className="studio-glow"></div>
          <div className="studio-visual-window">
            <div className="studio-window-top"><span className="studio-window-dots">● ● ●</span><span>PERFORMANCE OVERVIEW</span><span className="studio-live">● LIVE</span></div>
            <div className="studio-score"><div><small>INTERVIEW READINESS</small><strong>84<span>%</span></strong><label>Strong foundation · keep improving</label></div><div className="studio-ring"><span>84%</span></div></div>
            <div className="studio-bars"><div><span>Technical skills</span><i><b style={{width:"88%"}}></b></i><strong>88</strong></div><div><span>Communication</span><i><b style={{width:"76%"}}></b></i><strong>76</strong></div><div><span>Problem solving</span><i><b style={{width:"82%"}}></b></i><strong>82</strong></div></div>
            <div className="studio-window-foot"><span>✦ AI insights ready</span><span>YOUR NEXT STEP <b>→</b></span></div>
          </div>
          <div className="studio-float-card float-top"><span>✦</span><div><b>Personalized by AI</b><small>Built around your role</small></div></div>
          <div className="studio-float-card float-bottom"><span>↗</span><div><b>Progress that compounds</b><small>Practice · Review · Improve</small></div></div>
        </div>
      </section>

      {announcements.length > 0 && <section className="home-announcements" aria-label="Announcements">
        {announcements.slice(0, 3).map(item => <article key={item._id}><span className="home-announcement-label">ANNOUNCEMENT</span><div><strong>{item.title}</strong><p>{item.body}</p></div></article>)}
      </section>}

      <div className="home-content-sections">
        <section className="home-info-section" aria-labelledby="home-approach-title">
          <div className="home-section-heading">
            <p className="home-section-eyebrow">A CLEARER WAY TO PREPARE</p>
            <h2 id="home-approach-title">Make every practice session count.</h2>
            <p>Use focused practice, thoughtful feedback, and a simple review loop to prepare with confidence.</p>
          </div>
          <div className="home-value-grid">
            <article><span>01</span><h3>Choose your next step</h3><p>Build an interview plan or jump into a mock interview when you are ready to practice.</p><Link to="/interview-plan">Explore interview plans <span aria-hidden="true">↗</span></Link></article>
            <article><span>02</span><h3>Practice at your pace</h3><p>Work through interview questions in a focused space designed to help you express your experience clearly.</p><Link to="/mock-interview">Start a mock interview <span aria-hidden="true">↗</span></Link></article>
            <article><span>03</span><h3>Review and improve</h3><p>Return to your saved reports and completed sessions to reflect on your progress and next steps.</p><Link to="/profile">View your profile <span aria-hidden="true">↗</span></Link></article>
          </div>
        </section>

        <section className="home-next-step" aria-labelledby="home-next-step-title">
          <div><p className="home-section-eyebrow">YOUR NEXT OPPORTUNITY STARTS HERE</p><h2 id="home-next-step-title">Show up prepared for the conversation.</h2><p>Take a few minutes to practice today, then build on what you learn in your next session.</p></div>
          <Link to="/mock-interview">Start practicing <span aria-hidden="true">→</span></Link>
        </section>
      </div>

      <footer className="home-footer">
        <div className="home-footer-main">
          <div className="home-footer-brand"><span className="home-footer-mark">IS</span><div><strong>InterviewStudio</strong><p>Practice with purpose. Show up with confidence.</p></div></div>
          <nav aria-label="Footer navigation">
            <Link to="/interview-plan">Interview plan</Link>
            <Link to="/mock-interview">Mock interview</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/pages/about">About</Link>
            <Link to="/pages/terms">Terms</Link>
            <Link to="/pages/privacy">Privacy</Link>
          </nav>
        </div>
        <div className="home-footer-bottom"><span>AI interview practice · Built for focused preparation</span><span>© {new Date().getFullYear()} InterviewStudio</span></div>
      </footer>
    </main>
  );
};

export default Home;