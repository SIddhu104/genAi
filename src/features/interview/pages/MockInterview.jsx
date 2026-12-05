import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiCheckCircle,
  FiMic,
  FiRefreshCw,
  FiTarget,
  FiZap,
} from "react-icons/fi";
import { getProfilefunc } from "../../auth/services/auth.api.js";
import { useAuth } from "../../auth/Hooks/useAuth.js";
import { goToCreditPlans, isInsufficientCreditsError } from "../../../shared/credits.js";
import { createMockInterview, submitMockInterview } from "../services/interview.api.js";
import "../style/mock-interview.scss";

const difficulties = [
  { id: "easy", label: "Easy", description: "Build confidence" },
  { id: "medium", label: "Medium", description: "Balanced challenge" },
  { id: "hard", label: "Hard", description: "Push your limits" },
];

const errorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

export default function MockInterview() {
  const { updateCredits } = useAuth();
  const navigate = useNavigate();
  const [jobRole, setJobRole] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [jobDescription, setJobDescription] = useState("");
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [mock, setMock] = useState(null);
  const [answers, setAnswers] = useState({});
  const [activeCategory, setActiveCategory] = useState("technical");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const questions = mock?.questions || [];
  const finalCategory = questions.some(question => question.category === "coding") ? "coding" : "practical";
  const categories = [
    { id: "technical", label: "Technical / Theory" },
    { id: "behavioral", label: "Behavioral" },
    { id: finalCategory, label: finalCategory === "coding" ? "Coding" : "Practical" },
  ];
  const sectionQuestions = questions.filter(question => question.category === activeCategory);
  const currentQuestion = sectionQuestions[questionIndex];
  const answeredCount = questions.filter(question => answers[question.questionId]?.trim()).length;
  const currentGlobalIndex = currentQuestion
    ? questions.findIndex(question => question.questionId === currentQuestion.questionId) + 1
    : 0;
  const progress = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;

  useEffect(() => {
    let active = true;
    getProfilefunc()
      .then(data => {
        if (active) setProfile(data.profile);
      })
      .catch(requestError => {
        if (active) setError(errorMessage(requestError, "Could not check your saved resume."));
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  const generate = async event => {
    event.preventDefault();
    setError("");
    if (!profile?.hasResume) {
      setError("Upload a PDF resume in your profile before starting this resume-based mock interview.");
      return;
    }
    setBusy(true);
    try {
      const data = await createMockInterview({
        jobRole: jobRole.trim(),
        difficulty,
        jobDescription: jobDescription.trim(),
      });
      if (Number.isFinite(data?.creditsRemaining)) updateCredits(data.creditsRemaining);
      const generatedQuestions = data?.mockInterview?.questions || [];
      const countFor = category => generatedQuestions.filter(question => question.category === category).length;
      const hasExpectedQuestions = generatedQuestions.length === 60
        && countFor("technical") === 20
        && countFor("behavioral") === 20
        && ((countFor("practical") === 20 && countFor("coding") === 0)
          || (countFor("coding") === 20 && countFor("practical") === 0));
      if (!hasExpectedQuestions) {
        throw new Error("The interview must include 20 technical, 20 behavioral, and 20 practical or coding questions. Please try again.");
      }
      setMock({ ...data.mockInterview, questions: generatedQuestions });
      setAnswers({});
      setActiveCategory("technical");
      setQuestionIndex(0);
      setResult(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (requestError) {
      if (isInsufficientCreditsError(requestError)) {
        goToCreditPlans(navigate, requestError.response?.data?.message);
        return;
      }
      setError(errorMessage(requestError, "Question generation failed."));
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!mock?._id) return;
    setError("");
    setBusy(true);
    try {
      const response = await submitMockInterview(
        mock._id,
        questions.map(question => ({
          questionId: question.questionId,
          answer: answers[question.questionId] || "",
        })),
      );
      if (!response?.mockInterview) {
        throw new Error("The evaluation could not be loaded. Please try again.");
      }
      setResult(response.mockInterview);
      setMock(response.mockInterview);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (requestError) {
      setError(errorMessage(requestError, "Evaluation failed."));
    } finally {
      setBusy(false);
    }
  };

  const setAnswer = (questionId, answer) => {
    setAnswers(previous => ({ ...previous, [questionId]: answer }));
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech input is not supported in this browser. You can enter your answer by typing.");
      return;
    }
    if (!currentQuestion) return;

    setError("");
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onresult = event => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        const existingAnswer = answers[currentQuestion.questionId] || "";
        setAnswer(currentQuestion.questionId, `${existingAnswer}${existingAnswer ? " " : ""}${transcript}`);
      }
    };
    recognition.onerror = event => {
      setError(`Microphone error: ${event.error}. Check your microphone permission or type your answer instead.`);
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setListening(false);
      setError("Could not start speech input. Please try again or type your answer.");
    }
  };

  const goPrevious = () => {
    if (questionIndex > 0) {
      setQuestionIndex(index => index - 1);
      return;
    }
    const categoryIndex = categories.findIndex(category => category.id === activeCategory);
    if (categoryIndex > 0) {
      const previousCategory = categories[categoryIndex - 1].id;
      const previousCount = questions.filter(question => question.category === previousCategory).length;
      setActiveCategory(previousCategory);
      setQuestionIndex(Math.max(previousCount - 1, 0));
    }
  };

  const goNext = () => {
    if (questionIndex < sectionQuestions.length - 1) {
      setQuestionIndex(index => index + 1);
      return;
    }
    const categoryIndex = categories.findIndex(category => category.id === activeCategory);
    if (categoryIndex < categories.length - 1) {
      setActiveCategory(categories[categoryIndex + 1].id);
      setQuestionIndex(0);
    }
  };

  const reset = () => {
    if (!result && answeredCount > 0 && !window.confirm("Discard your answers and start over?")) return;
    setMock(null);
    setAnswers({});
    setResult(null);
    setActiveCategory("technical");
    setQuestionIndex(0);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const showSetup = !mock;
  const resultScore = Math.max(0, Math.min(100, Number(result?.totalScore) || 0));

  return (
    <main className="mock-page">
      <header className="mock-topbar">
        <Link className="mock-back-link" to="/">
          <FiArrowLeft aria-hidden="true" />
          <span>Home</span>
        </Link>
        <span className="mock-brand">
          <FiZap aria-hidden="true" />
          Interview Studio
        </span>
      </header>

      <section className="mock-hero">
        <div>
          <p className="mock-eyebrow">AI-POWERED PRACTICE</p>
          <h1>
            Prepare with purpose.
            <span> Perform with confidence.</span>
          </h1>
          <p className="mock-hero-copy">
            60 questions tailored to your resume: 20 technical/theory, 20 behavioral, and 20 practical tasks—or coding questions for an IT background.
          </p>
        </div>
        <div className="mock-hero-stat" aria-label="60 questions across three sections">
          <strong>60</strong>
          <span>questions</span>
          <i />
          <span>3 focused sections</span>
        </div>
      </section>

      {error && <p className="mock-error" role="alert">{error}</p>}

      {showSetup && (
        <form className="mock-setup-card" onSubmit={generate}>
          <div className="mock-section-heading">
            <span className="mock-step-number">01</span>
            <div>
              <h2>Build your interview</h2>
              <p>Share a little context so your questions feel relevant to your goals.</p>
            </div>
          </div>

          <div className="mock-setup-grid">
            <div className="mock-form-column">
              <label className="mock-field">
                <span>Target role <b>Required</b></span>
                <input
                  required
                  maxLength={100}
                  value={jobRole}
                  onChange={event => setJobRole(event.target.value)}
                  placeholder="e.g. MERN Stack Developer"
                />
              </label>

              <fieldset className="mock-difficulty">
                <legend>Choose a difficulty</legend>
                <div className="mock-difficulty-options">
                  {difficulties.map(option => (
                    <label className={`mock-difficulty-option ${difficulty === option.id ? "selected" : ""}`} key={option.id}>
                      <input
                        type="radio"
                        name="difficulty"
                        value={option.id}
                        checked={difficulty === option.id}
                        onChange={() => setDifficulty(option.id)}
                      />
                      <span className="mock-radio-mark" />
                      <span className="mock-difficulty-label">{option.label}</span>
                      <small>{option.description}</small>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className={`mock-profile-card ${profile?.hasResume ? "ready" : ""}`} aria-live="polite">
                <div className="mock-promise-icon"><FiCheckCircle aria-hidden="true" /></div>
                <div>
                  <strong>{profileLoading ? "Checking your profile…" : profile?.hasResume ? "Resume profile ready" : "Add a resume to your profile"}</strong>
                  <p>{profile?.resumeFileName || "Your saved PDF resume is used to tailor all three question sections to your experience."}</p>
                  <Link to="/profile">{profile?.hasResume ? "Replace resume" : "Upload resume"} <FiArrowRight aria-hidden="true" /></Link>
                </div>
              </div>
            </div>

            <div className="mock-form-column">
              <label className="mock-field mock-description-field">
                <span>Job description <small>Optional</small></span>
                <textarea
                  maxLength={12000}
                  rows={11}
                  value={jobDescription}
                  onChange={event => setJobDescription(event.target.value)}
                  placeholder="Add responsibilities or skills from the role to make your interview more tailored."
                />
                <small className="mock-field-hint">{jobDescription.length.toLocaleString()} / 12,000</small>
              </label>

              <div className="mock-promise-card">
                <div className="mock-promise-icon"><FiTarget aria-hidden="true" /></div>
                <div>
                  <strong>A complete practice loop</strong>
                  <p>20 technical/theory questions, 20 behavioral questions, and 20 practical tasks—or coding questions when your resume shows an IT background.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mock-setup-footer">
            <p><FiCheckCircle aria-hidden="true" /> Mock-interview pricing is set by the admin; evaluation is included in that cost.</p>
            <button className="mock-primary-button" type="submit" disabled={busy || profileLoading || !profile?.hasResume}>
              {busy ? <span className="mock-spinner" aria-hidden="true" /> : <FiZap aria-hidden="true" />}
              {busy ? "Creating your interview…" : "Create my interview"}
              {!busy && <FiArrowRight aria-hidden="true" />}
            </button>
          </div>
        </form>
      )}

      {mock && !result && (
        <section className="mock-session">
          <div className="mock-session-heading">
            <div>
              <p className="mock-eyebrow">YOUR PRACTICE SESSION</p>
              <h2>{mock.jobRole} <span>·</span> {mock.difficulty}</h2>
            </div>
            <button className="mock-text-button" type="button" onClick={reset} disabled={busy}>
              <FiRefreshCw aria-hidden="true" /> Start over
            </button>
          </div>

          <div className="mock-progress-card">
            <div className="mock-progress-copy">
              <span>{answeredCount} of {questions.length} answered</span>
              <strong>{progress}%</strong>
            </div>
            <div
              className="mock-progress-track"
              role="progressbar"
              aria-label="Interview questions answered"
              aria-valuenow={answeredCount}
              aria-valuemin={0}
              aria-valuemax={questions.length}
            >
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="mock-category-tabs" role="tablist" aria-label="Question category">
            {categories.map(category => {
              const count = questions.filter(question => question.category === category.id).length;
              const done = questions.filter(question => question.category === category.id && answers[question.questionId]?.trim()).length;
              const selected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  className={`mock-category-tab ${selected ? "active" : ""}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveCategory(category.id);
                    setQuestionIndex(0);
                  }}
                  disabled={busy}
                >
                  <span>{category.label}</span>
                  <small>{done}/{count} answered</small>
                </button>
              );
            })}
          </div>

          {currentQuestion ? (
            <div className="mock-workspace">
              <aside className="mock-question-nav">
                <div className="mock-nav-heading">
                  <h3>{categories.find(category => category.id === activeCategory)?.label} questions</h3>
                  <span>{sectionQuestions.length}</span>
                </div>
                <div className="mock-question-grid" aria-label="Choose a question">
                  {sectionQuestions.map((question, index) => {
                    const answered = Boolean(answers[question.questionId]?.trim());
                    const current = index === questionIndex;
                    return (
                      <button
                        key={question.questionId}
                        className={`mock-question-number ${answered ? "answered" : ""} ${current ? "current" : ""}`}
                        type="button"
                        aria-label={`Question ${index + 1}${answered ? ", answered" : ", unanswered"}`}
                        aria-current={current ? "step" : undefined}
                        onClick={() => setQuestionIndex(index)}
                        disabled={busy}
                      >
                        {answered ? <FiCheck aria-hidden="true" /> : index + 1}
                      </button>
                    );
                  })}
                </div>
                <div className="mock-nav-legend">
                  <span><i className="legend-current" />Current</span>
                  <span><i className="legend-answered" />Answered</span>
                </div>
              </aside>

              <article className="mock-question-card">
                <div className="mock-question-meta">
                  <span className={`mock-topic-pill ${activeCategory}`}>
                    {categories.find(category => category.id === activeCategory)?.label}
                  </span>
                  {currentQuestion.questionType === "coding" && activeCategory !== "coding" && <span className="mock-question-type">Coding</span>}
                  {currentQuestion.questionType === "practical" && <span className="mock-question-type">Practical task</span>}
                  <span>{currentQuestion.topic || "General"}</span>
                  <span className="mock-question-count">Question {currentGlobalIndex} / {questions.length}</span>
                </div>

                <h3><span>{String(questionIndex + 1).padStart(2, "0")}</span>{currentQuestion.question}</h3>

                <label className="mock-answer-field">
                  <span>Your answer</span>
                  <textarea
                    rows={8}
                    value={answers[currentQuestion.questionId] || ""}
                    onChange={event => setAnswer(currentQuestion.questionId, event.target.value)}
                    placeholder="Explain your thinking clearly. You can revise your answer before submitting."
                    disabled={busy}
                  />
                </label>

                <div className="mock-answer-tools">
                  <span>{(answers[currentQuestion.questionId] || "").trim().split(/\s+/).filter(Boolean).length} words</span>
                  <button className={`mock-mic-button ${listening ? "listening" : ""}`} type="button" onClick={startListening} disabled={busy || listening}>
                    <FiMic aria-hidden="true" />
                    {listening ? "Listening…" : "Answer by voice"}
                  </button>
                </div>

                <div className="mock-question-actions">
                  <button className="mock-secondary-button" type="button" onClick={goPrevious} disabled={busy || (questionIndex === 0 && activeCategory === categories[0].id)}>
                    <FiArrowLeft aria-hidden="true" /> Previous
                  </button>
                  <button className="mock-primary-button" type="button" onClick={goNext} disabled={busy || (questionIndex === sectionQuestions.length - 1 && activeCategory === categories[categories.length - 1].id)}>
                    Next question <FiArrowRight aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>
          ) : (
            <div className="mock-empty-state" role="alert">
              <h3>No questions are available in this section.</h3>
              <p>Try switching sections or start a new interview.</p>
            </div>
          )}

          <div className="mock-submit-bar">
            <p>
              {answeredCount === questions.length
                ? "You’ve answered every question. Ready for your results?"
                : `${questions.length - answeredCount} unanswered ${questions.length - answeredCount === 1 ? "question" : "questions"} will be evaluated as blank.`}
            </p>
            <button className="mock-primary-button" type="button" onClick={submit} disabled={busy || !questions.length}>
              {busy ? <span className="mock-spinner" aria-hidden="true" /> : <FiCheckCircle aria-hidden="true" />}
              {busy ? "Evaluating your answers…" : "Finish and get feedback"}
            </button>
          </div>
        </section>
      )}

      {result && (
        <section className="mock-results">
          <div className="mock-results-heading">
            <div>
              <p className="mock-eyebrow">SESSION COMPLETE</p>
              <h2>Your progress, at a glance.</h2>
              <p>{result.jobRole} <span>·</span> {result.difficulty} difficulty</p>
            </div>
            <button className="mock-text-button" type="button" onClick={reset}>
              <FiRefreshCw aria-hidden="true" /> New interview
            </button>
          </div>

          <div className="mock-results-summary">
            <div className="mock-score-card">
              <div className="mock-score-ring" style={{ "--score": `${resultScore}%` }}>
                <div><strong>{resultScore}</strong><span>/100</span></div>
              </div>
              <div>
                <strong>Overall score</strong>
                <p>{resultScore >= 80 ? "Excellent work — keep sharpening your edge." : resultScore >= 60 ? "A solid start. Review the feedback to improve." : "Use this as a baseline and follow your roadmap."}</p>
              </div>
            </div>
            <div className="mock-summary-stat">
              <span>Questions evaluated</span>
              <strong>{result.answers?.length || questions.length}</strong>
            </div>
            <div className="mock-summary-stat">
              <span>Practice sections</span>
              <strong>03</strong>
            </div>
          </div>

          <div className="mock-feedback-grid">
            <section className="mock-feedback-card strengths">
              <h3><FiCheckCircle aria-hidden="true" /> What went well</h3>
              {result.strengths?.length
                ? <ul>{result.strengths.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
                : <p>No strengths were included in this evaluation.</p>}
            </section>
            <section className="mock-feedback-card improvements">
              <h3><FiTarget aria-hidden="true" /> Focus areas</h3>
              {result.weaknesses?.length
                ? <ul>{result.weaknesses.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
                : <p>No focus areas were included in this evaluation.</p>}
            </section>
          </div>

          <section className="mock-review-section">
            <div className="mock-section-heading">
              <span className="mock-step-number">02</span>
              <div>
                <h2>Question-by-question feedback</h2>
                <p>Review your response, score, and a stronger answer outline.</p>
              </div>
            </div>
            <div className="mock-review-list">
              {(result.answers || []).map((answer, index) => (
                <details className="mock-review-item" key={answer.questionId || index}>
                  <summary>
                    <span className="mock-review-index">{String(index + 1).padStart(2, "0")}</span>
                    <span className="mock-review-question">{answer.question}</span>
                    <span className="mock-review-score">{Number(answer.score) || 0}<small>/100</small></span>
                  </summary>
                  <div className="mock-review-content">
                    <div><span>Your answer</span><p>{answer.answer || "No answer submitted."}</p></div>
                    <div><span>Feedback</span><p>{answer.feedback || "No feedback provided."}</p></div>
                    <div><span>Strong answer outline</span><p>{answer.idealAnswer || "No answer outline provided."}</p></div>
                  </div>
                </details>
              ))}
            </div>
          </section>

          <section className="mock-roadmap-section">
            <div className="mock-section-heading">
              <span className="mock-step-number">03</span>
              <div>
                <h2>Your improvement roadmap</h2>
                <p>Small, focused steps to turn today’s feedback into progress.</p>
              </div>
            </div>
            <div className="mock-roadmap-grid">
              {(result.improvementRoadmap || []).map((day, index) => (
                <article className="mock-roadmap-card" key={`${day.day}-${index}`}>
                  <span>DAY {day.day}</span>
                  <h3>{day.focus}</h3>
                  <ul>{(day.tasks || []).map((task, taskIndex) => <li key={taskIndex}>{task}</li>)}</ul>
                </article>
              ))}
            </div>
          </section>

          <button className="mock-primary-button mock-new-interview-button" type="button" onClick={reset}>
            <FiRefreshCw aria-hidden="true" /> Start another interview
          </button>
        </section>
      )}
    </main>
  );
}
