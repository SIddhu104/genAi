import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowUpRight, FiCheck, FiDownload, FiFileText, FiInfo, FiPlus, FiRefreshCw, FiUploadCloud } from "react-icons/fi";
import { getProfilefunc } from "../../auth/services/auth.api.js";
import { useAuth } from "../../auth/Hooks/useAuth.js";
import { goToCreditPlans, isInsufficientCreditsError } from "../../../shared/credits.js";
import { downloadResumeBuilderPdf, generateResumeBuilderDraft } from "../services/interview.api.js";
import { getCredits, getFeaturePricing, getResumeTemplates } from "../../../shared/platform.api.js";
import "./resume-builder.scss";

const emptyResume = {
  fullName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  summary: "",
  skills: [],
  experience: [],
  education: [],
  projects: [],
};

const splitLines = value => String(value || "").split("\n").map(line => line.trim()).filter(Boolean);

export default function ResumeBuilder() {
  const { user, updateCredits } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [generatedTemplate, setGeneratedTemplate] = useState(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [feature, setFeature] = useState(null);
  const [credits, setCredits] = useState(0);
  const [source, setSource] = useState("saved");
  const [file, setFile] = useState(null);
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [settingsReady, setSettingsReady] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");

  useEffect(() => {
    let active = true;
    Promise.allSettled([getProfilefunc(), getCredits(), getFeaturePricing(), getResumeTemplates()])
      .then(([profileResult, creditResult, pricingResult, templateResult]) => {
        if (!active) return;
        const warnings = [];
        if (profileResult.status === "fulfilled") {
          setProfile(profileResult.value.profile);
          if (!profileResult.value.profile?.hasResume) setSource("upload");
        } else {
          setSource("upload");
          warnings.push(profileResult.reason?.response?.data?.message || "Saved resume details could not be loaded. Upload a PDF to continue.");
        }

        if (creditResult.status === "fulfilled") {
          setCredits(creditResult.value.credits || 0);
        }
        if (pricingResult.status === "fulfilled") {
          setFeature((pricingResult.value.features || []).find(item => item.key === "resume_creation") || null);
        }
        const requiredSettingsReady = creditResult.status === "fulfilled" && pricingResult.status === "fulfilled";
        setSettingsReady(requiredSettingsReady);
        if (!requiredSettingsReady) {
          const failure = creditResult.status === "rejected" ? creditResult.reason : pricingResult.reason;
          setError(failure?.response?.data?.message || "Credit or pricing details could not be loaded. Refresh and try again.");
        }

        if (templateResult.status === "fulfilled") {
          const availableTemplates = templateResult.value.templates || [];
          setTemplates(availableTemplates);
          setSelectedTemplateId(availableTemplates[0]?._id || "");
          if (!availableTemplates.length) warnings.push("No uploaded templates are available; the standard Modern layout will be used.");
        } else {
          setTemplates([]);
          setSelectedTemplateId("");
          warnings.push("Templates could not be loaded; the latest admin template will be used, or Modern if none exist.");
        }
        if (warnings.length) {
          setNotice(warnings.join(" "));
          setNoticeType("info");
        }
      })
      .catch(requestError => {
        if (active) setError(requestError.response?.data?.message || "Could not load resume builder settings.");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const configuredCost = Number(feature?.credits);
  const isAdmin = user?.role === "admin";
  const configuredUserCost = Number.isInteger(configuredCost) && configuredCost >= 0 ? configuredCost : 5;
  const cost = isAdmin ? 0 : configuredUserCost;
  const canUseSaved = Boolean(profile?.hasResume);
  const selectedTemplate = templates.find(template => template._id === selectedTemplateId) || generatedTemplate;

  const updateResume = (field, value) => setResume(current => ({ ...current, [field]: value }));
  const updateEntry = (section, index, field, value) => setResume(current => ({
    ...current,
    [section]: current[section].map((entry, entryIndex) => entryIndex === index ? { ...entry, [field]: value } : entry),
  }));
  const addEntry = section => {
    const emptyEntry = {
      experience: { title: "", company: "", location: "", period: "", highlights: [] },
      education: { degree: "", institution: "", location: "", period: "", details: "" },
      projects: { name: "", technologies: [], description: "" },
    }[section];
    setResume(current => ({ ...current, [section]: [...current[section], emptyEntry] }));
  };
  const removeEntry = (section, index) => setResume(current => ({
    ...current,
    [section]: current[section].filter((_, entryIndex) => entryIndex !== index),
  }));

  const generate = async event => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!settingsReady) {
      setError("Credit settings are unavailable. Refresh and try again.");
      return;
    }
    if (feature?.enabled === false) {
      setError("The resume builder is currently disabled.");
      return;
    }
    if (!isAdmin && credits <= 0) {
      goToCreditPlans(navigate, "You are out of credits. Choose a plan to continue.");
      return;
    }
    if (!isAdmin && credits < cost) {
      goToCreditPlans(navigate, `You need ${cost} credits to generate a resume. Choose a plan to continue.`);
      return;
    }
    if (source === "saved" && !canUseSaved) {
      setError("Save a resume to your profile or choose an uploaded PDF.");
      return;
    }
    if (source === "upload" && !file) {
      setError("Choose a PDF resume to upload.");
      return;
    }
    if (file && (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf"))) {
      setError("Please choose a PDF resume.");
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) {
      setError("The PDF must be 5 MB or smaller.");
      return;
    }

    const formData = new FormData();
    formData.append("jobTitle", jobTitle);
    formData.append("jobDescription", jobDescription);
    if (selectedTemplateId && selectedTemplate) formData.append("templateId", selectedTemplateId);
    if (source === "upload" && file) formData.append("resume", file);
    setGenerating(true);
    try {
      const response = await generateResumeBuilderDraft(formData);
      setResume(response.resume);
      setSelectedTemplateId(response.template?._id || "");
      setGeneratedTemplate(response.template || null);
      setCredits(response.creditsRemaining);
      updateCredits(response.creditsRemaining);
      setNoticeType("success");
      setNotice(`${response.message} ${response.creditsUsed ? `${response.creditsUsed} credits used.` : "No credits used."}`);
    } catch (requestError) {
      if (isInsufficientCreditsError(requestError)) {
        goToCreditPlans(navigate, requestError.response?.data?.message);
        return;
      }
      setError(requestError.response?.data?.message || "Could not generate your resume draft.");
    } finally {
      setGenerating(false);
    }
  };

  const downloadPdf = async () => {
    if (!resume) return;
    setError("");
    setDownloading(true);
    try {
      const pdf = await downloadResumeBuilderPdf({ resume, templateId: selectedTemplateId });
      const url = URL.createObjectURL(pdf);
      const link = document.createElement("a");
      const filename = String(resume.fullName || "resume").trim().replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "resume";
      link.href = url;
      link.download = `${filename}.pdf`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (requestError) {
      let message = requestError.response?.data?.message;
      const errorBody = requestError.response?.data;
      if (!message && errorBody instanceof Blob) {
        try {
          message = JSON.parse(await errorBody.text()).message;
        } catch {
          message = "";
        }
      }
      setError(message || "Could not download the resume PDF.");
    } finally {
      setDownloading(false);
    }
  };

  const experience = useMemo(() => resume?.experience || [], [resume]);
  const education = useMemo(() => resume?.education || [], [resume]);
  const projects = useMemo(() => resume?.projects || [], [resume]);

  if (loading) {
    return <main className="resume-builder-page"><p role="status">Loading resume builder…</p></main>;
  }

  return (
    <main className="resume-builder-page">
      <header className="resume-builder-heading">
        <div>
          <p className="resume-builder-eyebrow"><FiFileText aria-hidden="true" /> CAREER TOOL</p>
          <h1>AI Resume Builder</h1>
          <p>Turn your experience into a clear, ATS-friendly resume draft. Review every detail, make edits, then download your finished resume as a PDF.</p>
        </div>
        <div className="resume-credit-badge"><span>{credits}</span><small>credits available</small></div>
      </header>

      {error && <p className="resume-builder-message error" role="alert">{error}</p>}
      {notice && <p className={`resume-builder-message ${noticeType}`} role="status">{noticeType === "info" ? <FiInfo aria-hidden="true" /> : <FiCheck aria-hidden="true" />}{notice}</p>}

      {!resume && <section className="resume-generate-card">
        <div className="resume-card-heading">
          <div><span className="resume-step">01</span><div><h2>Start with your resume</h2><p>Choose your saved profile resume or upload a PDF for this draft.</p></div></div>
          <span className="resume-format-chip">{templates.length} template{templates.length === 1 ? "" : "s"} available</span>
        </div>
        <form className="resume-generate-form" onSubmit={generate}>
          <fieldset className="resume-template-options">
            <legend>Resume template <small>Optional — the first available design is selected automatically.</small></legend>
            <div className="resume-template-grid">
              {templates.map(template => <button
                type="button"
                key={template._id}
                className={`resume-template-choice${selectedTemplateId === template._id ? " selected" : ""}`}
                aria-pressed={selectedTemplateId === template._id}
                onClick={() => setSelectedTemplateId(template._id)}
              >
                <img src={template.previewImage} alt={`${template.name} resume template`} />
                <span><strong>{template.name}</strong><small>{template.layout} layout</small></span>
              </button>)}
              {!templates.length && <p className="resume-template-empty">No resume templates are available yet. Please check back later.</p>}
            </div>
          </fieldset>
          <fieldset className="resume-source-options">
            <legend>Resume source</legend>
            <label className={!canUseSaved ? "disabled" : ""}>
              <input type="radio" name="resume-source" value="saved" checked={source === "saved"} disabled={!canUseSaved} onChange={() => setSource("saved")} />
              <span><strong>Use saved resume</strong><small>{canUseSaved ? profile.resumeFileName || "From your profile" : "No resume saved to your profile"}</small></span>
            </label>
            <label>
              <input type="radio" name="resume-source" value="upload" checked={source === "upload"} onChange={() => setSource("upload")} />
              <span><strong>Upload a PDF</strong><small>PDF only · maximum 5 MB</small></span>
            </label>
          </fieldset>
          {source === "upload" && <label className="resume-file-picker"><FiUploadCloud aria-hidden="true" /><span>{file ? file.name : "Choose a text-based PDF resume"}</span><input type="file" accept="application/pdf,.pdf" onChange={event => setFile(event.target.files?.[0] || null)} /></label>}
          {!canUseSaved && <p className="resume-profile-link">Want to keep it ready for next time? <Link to="/profile">Save a resume to your profile <FiArrowUpRight aria-hidden="true" /></Link></p>}
          <div className="resume-target-fields">
            <label>Target role <span>Optional</span><input maxLength={120} value={jobTitle} onChange={event => setJobTitle(event.target.value)} placeholder="e.g. Frontend Developer" /></label>
            <label>Job description <span>Optional</span><textarea rows={4} maxLength={5000} value={jobDescription} onChange={event => setJobDescription(event.target.value)} placeholder="Paste a job description to tailor your resume." /></label>
          </div>
          <div className="resume-generate-footer">
            <p>{feature?.enabled === false ? "The resume builder is currently disabled." : isAdmin ? "Admin accounts can use this feature without credits." : `Generating a draft uses ${cost} credits.`}</p>
            <div>{!isAdmin && (credits <= 0 || credits < cost) && <Link to="/billing">Get credits</Link>}<button type="submit" disabled={generating || !settingsReady || feature?.enabled === false}>{generating ? "Generating…" : "Generate resume"}<FiArrowUpRight aria-hidden="true" /></button></div>
          </div>
        </form>
      </section>}

      {resume && <div className="resume-workspace">
        <div className="resume-workspace-top">
          <div><p className="resume-builder-eyebrow">YOUR DRAFT</p><h2>Edit and review</h2><p>Using the <strong>{selectedTemplate?.name || "standard Modern"}</strong> layout. Your changes stay in this session.</p></div>
          <div className="resume-workspace-actions">
            <button type="button" className="resume-secondary-button" onClick={downloadPdf} disabled={downloading}><FiDownload aria-hidden="true" /> {downloading ? "Preparing PDF…" : "Download PDF"}</button>
            <button type="button" className="resume-secondary-button" onClick={() => { setResume(null); setGeneratedTemplate(null); setNotice(""); }}><FiRefreshCw aria-hidden="true" /> New draft ({isAdmin ? "no credits" : `${cost} credits`})</button>
          </div>
        </div>
        <div className="resume-editor-preview">
          <section className="resume-editor-card">
            <h3><span>01</span> Contact &amp; summary</h3>
            <div className="resume-editor-grid">
              <label>Full name<input value={resume.fullName} onChange={event => updateResume("fullName", event.target.value)} /></label>
              <label>Email<input type="email" value={resume.email} onChange={event => updateResume("email", event.target.value)} /></label>
              <label>Phone<input value={resume.phone} onChange={event => updateResume("phone", event.target.value)} /></label>
              <label>Location<input value={resume.location} onChange={event => updateResume("location", event.target.value)} /></label>
              <label className="resume-editor-wide">LinkedIn / portfolio<input value={resume.linkedin} onChange={event => updateResume("linkedin", event.target.value)} /></label>
              <label className="resume-editor-wide">Professional summary<textarea rows={5} value={resume.summary} onChange={event => updateResume("summary", event.target.value)} /></label>
              <label className="resume-editor-wide">Skills <span>One per line</span><textarea rows={4} value={(resume.skills || []).join("\n")} onChange={event => updateResume("skills", splitLines(event.target.value))} /></label>
            </div>
          </section>

          <section className="resume-editor-card">
            <div className="resume-editor-section-heading"><h3><span>02</span> Experience</h3><button type="button" onClick={() => addEntry("experience")}><FiPlus /> Add role</button></div>
            {experience.map((item, index) => <div className="resume-entry-editor" key={`experience-${index}`}>
              <button type="button" className="resume-remove-entry" onClick={() => removeEntry("experience", index)}>Remove</button>
              <div className="resume-editor-grid">
                <label>Job title<input value={item.title} onChange={event => updateEntry("experience", index, "title", event.target.value)} /></label>
                <label>Company<input value={item.company} onChange={event => updateEntry("experience", index, "company", event.target.value)} /></label>
                <label>Location<input value={item.location} onChange={event => updateEntry("experience", index, "location", event.target.value)} /></label>
                <label>Dates<input value={item.period} onChange={event => updateEntry("experience", index, "period", event.target.value)} /></label>
                <label className="resume-editor-wide">Highlights <span>One per line</span><textarea rows={4} value={(item.highlights || []).join("\n")} onChange={event => updateEntry("experience", index, "highlights", splitLines(event.target.value))} /></label>
              </div>
            </div>)}
            {!experience.length && <p className="resume-empty-section">No experience added. Use “Add role” to include it.</p>}
          </section>

          <section className="resume-editor-card">
            <div className="resume-editor-section-heading"><h3><span>03</span> Education</h3><button type="button" onClick={() => addEntry("education")}><FiPlus /> Add education</button></div>
            {education.map((item, index) => <div className="resume-entry-editor" key={`education-${index}`}>
              <button type="button" className="resume-remove-entry" onClick={() => removeEntry("education", index)}>Remove</button>
              <div className="resume-editor-grid">
                <label>Degree<input value={item.degree} onChange={event => updateEntry("education", index, "degree", event.target.value)} /></label>
                <label>Institution<input value={item.institution} onChange={event => updateEntry("education", index, "institution", event.target.value)} /></label>
                <label>Location<input value={item.location} onChange={event => updateEntry("education", index, "location", event.target.value)} /></label>
                <label>Dates<input value={item.period} onChange={event => updateEntry("education", index, "period", event.target.value)} /></label>
                <label className="resume-editor-wide">Details<textarea rows={3} value={item.details} onChange={event => updateEntry("education", index, "details", event.target.value)} /></label>
              </div>
            </div>)}
            {!education.length && <p className="resume-empty-section">No education added. Use “Add education” to include it.</p>}
          </section>

          <section className="resume-editor-card">
            <div className="resume-editor-section-heading"><h3><span>04</span> Projects</h3><button type="button" onClick={() => addEntry("projects")}><FiPlus /> Add project</button></div>
            {projects.map((item, index) => <div className="resume-entry-editor" key={`project-${index}`}>
              <button type="button" className="resume-remove-entry" onClick={() => removeEntry("projects", index)}>Remove</button>
              <div className="resume-editor-grid">
                <label>Project name<input value={item.name} onChange={event => updateEntry("projects", index, "name", event.target.value)} /></label>
                <label>Technologies <span>Comma separated</span><input value={(item.technologies || []).join(", ")} onChange={event => updateEntry("projects", index, "technologies", event.target.value.split(",").map(value => value.trim()).filter(Boolean))} /></label>
                <label className="resume-editor-wide">Description<textarea rows={4} value={item.description} onChange={event => updateEntry("projects", index, "description", event.target.value)} /></label>
              </div>
            </div>)}
            {!projects.length && <p className="resume-empty-section">No projects added. Use “Add project” to include one.</p>}
          </section>

          <article className={`resume-print-root layout-${selectedTemplate?.layout || "modern"}`}>
            <header><h1>{resume.fullName || "Your Name"}</h1><p>{[resume.email, resume.phone, resume.location, resume.linkedin].filter(Boolean).join(" · ")}</p></header>
            {resume.summary && <section><h2>Professional Summary</h2><p>{resume.summary}</p></section>}
            {!!resume.skills?.length && <section><h2>Skills</h2><p className="resume-print-skills">{resume.skills.join(" · ")}</p></section>}
            {!!experience.length && <section><h2>Experience</h2>{experience.map((item, index) => <div className="resume-print-entry" key={`print-exp-${index}`}><div><strong>{item.title}</strong>{item.company && <span>{item.company}</span>}</div><div className="resume-print-meta">{[item.location, item.period].filter(Boolean).join(" · ")}</div>{!!item.highlights?.length && <ul>{item.highlights.map((line, lineIndex) => <li key={lineIndex}>{line}</li>)}</ul>}</div>)}</section>}
            {!!education.length && <section><h2>Education</h2>{education.map((item, index) => <div className="resume-print-entry" key={`print-edu-${index}`}><div><strong>{item.degree}</strong>{item.institution && <span>{item.institution}</span>}</div><div className="resume-print-meta">{[item.location, item.period].filter(Boolean).join(" · ")}</div>{item.details && <p>{item.details}</p>}</div>)}</section>}
            {!!projects.length && <section><h2>Projects</h2>{projects.map((item, index) => <div className="resume-print-entry" key={`print-proj-${index}`}><strong>{item.name}</strong>{!!item.technologies?.length && <span className="resume-print-meta">{item.technologies.join(", ")}</span>}{item.description && <p>{item.description}</p>}</div>)}</section>}
          </article>
        </div>
      </div>}
    </main>
  );
}
