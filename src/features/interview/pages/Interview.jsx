import React, { useState,useEffect } from "react";
import "../style/interview.scss";
import { FaCode, FaComments, FaLocationArrow, FaFilePdf,} from "react-icons/fa";
import { FiChevronDown } from "react-icons/fi";
import { useInterview } from "../Hooks/useInterview.js";
import {useParams} from 'react-router-dom'
import Loading from "../../auth/components/Loading.jsx";




const Interview = () => {
  const [activeTab, setActiveTab] = useState("technical");
  const [openIndexes, setOpenIndexes] = useState([0]);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  const { report, fetchReportById, getAllReports, loading,getResumepdf} = useInterview();

  const {interviewId} = useParams()

  const handleResumeDownload = async () => {
    setActionError("");
    try {
      await getResumepdf({ interviewReportId: interviewId });
    } catch (error) {
      setActionError(error.response?.data?.message || "Could not prepare your resume.");
    }
  };

  useEffect(() => {
    let active = true;
    const loadReport = async () => {
      try {
        if (interviewId) await fetchReportById(interviewId);
        else await getAllReports();
        if (active) setLoadError("");
      } catch (error) {
        if (active) setLoadError(error.response?.data?.message || "Could not load this interview report.");
      }
    };
    loadReport();
    return () => { active = false; };
  }, [interviewId, fetchReportById, getAllReports]);

if (loading) {
  return <Loading />;
}

if (!loading && !report) {
  return (
    <main className="interview">
      <div className="interview-panel">
        <div>
          <h2>{loadError ? "Unable to load report" : "No interview report found."}</h2>
          {loadError && <p role="alert">{loadError}</p>}
        </div>
      </div>
    </main>
  );
}


    const TABS = [
  { id: "technical", label: "Technical Questions", icon: <FaCode /> },
  { id: "behavioral", label: "Behavioral Questions", icon: <FaComments /> },
  { id: "roadmap", label: "Road Map", icon: <FaLocationArrow /> },
];

const SKILL_COLORS = ["red", "orange", "olive", "green"];

  const {
    matchScore = 0,
    technicalQuestions = [],
    behavioralQuestions = [],
    skillGaps = [],
    preparationPlans = [],
  } = report;

  const activeQuestions =

  activeTab === "technical" ? technicalQuestions : behavioralQuestions;
  
  const activeLabel = TABS.find((t) => t.id === activeTab)?.label;
 
  const toggleQuestion = (i) =>
    setOpenIndexes((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
    );

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  
  const progress = (matchScore / 100) * circumference;

  const matchLabel =
    matchScore >= 80
      ? "Strong match for this role"
      : matchScore >= 60
        ? "Good match for this role"
        : "Needs improvement for this role";

  return (
    <main className="interview">
      <div className="interview-panel">
      <aside className="sidebar left-sidebar">
  <div>
    <p className="sidebar-label">Sections</p>

    <nav className="tab-nav">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={`tab-item ${activeTab === tab.id ? "active" : ""}`}
          onClick={() => {
            setActiveTab(tab.id);
            setOpenIndexes([0]);
          }}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </nav>
  </div>

  <div className="resume-download">
    <button
      className="resume-btn"
      onClick={handleResumeDownload}
    >
      <FaFilePdf />
      <span>Download AI Resume</span>
    </button>

    {actionError && <p className="resume-error" role="alert">{actionError}</p>}
    <p>Professional ATS-friendly resume generated using AI.</p>
  </div>
</aside>

        <section className="main-content">
          {activeTab === "roadmap" ? (
            <>
              <div className="content-header">
                <h2>Preparation Road Map</h2>
                <span className="count-badge">
                  {preparationPlans.length}-day plan
                </span>
              </div>
              <div className="timeline">
                {preparationPlans.map((plan, index) => (
                  <div className="timeline-item" key={plan.day ?? index}>
                    <div className="timeline-marker">
                      <span className="dot" />
                      {index !== preparationPlans.length - 1 && (
                        <span className="line" />
                      )}
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-heading">
                        <span className="day-badge">Day {plan.day}</span>
                        <h3>{plan.focus}</h3>
                      </div>
                      <ul>
                        {plan.tasks?.map((task, i) => (
                          <li key={i}>{task}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="content-header">
                <h2>{activeLabel}</h2>
                <span className="count-badge">
                  {activeQuestions.length} questions
                </span>
              </div>
              <div className="question-list">
                {activeQuestions.map((q, index) => {
                  const isOpen = openIndexes.includes(index);
                  return (
                    <div
                      key={index}
                      className={`question-card ${isOpen ? "open" : ""}`}
                    >
                      <button
                        className="question-header"
                        onClick={() => toggleQuestion(index)}
                      >
                        <span className="question-index">Q{index + 1}</span>
                        <span className="question-text">{q.question}</span>
                        <FiChevronDown className="chevron" />
                      </button>
                      {isOpen && (
                        <div className="question-body">
                          <div className="tag-block">
                            <span className="tag intention-tag">Intention</span>
                            <p>{q.intention}</p>
                          </div>
                          <div className="tag-block">
                            <span className="tag answer-tag">Model Answer</span>
                            <p>{q.answer}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        <aside className="sidebar right-sidebar">
          <p className="sidebar-label">Match Score</p>
          <div className="score-ring">
            <svg viewBox="0 0 100 100">
              <circle className="ring-bg" cx="50" cy="50" r={radius} />
              <circle
                className="ring-progress"
                cx="50"
                cy="50"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={circumference - progress}
              />
            </svg>
            <div className="ring-label">
              <span className="ring-value">{matchScore}</span>
              <span className="ring-unit">%</span>
            </div>
          </div>
          <p className="match-caption">{matchLabel}</p>
          <p className="sidebar-label skill-gaps-label">Skill Gaps</p>
          <div className="skill-gap-list">
            {skillGaps.map((gap, index) => (
              <span
                key={index}
                className={`skill-badge ${SKILL_COLORS[index % SKILL_COLORS.length]}`}
              >
                {gap.skill}
              </span>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
};

export default Interview;