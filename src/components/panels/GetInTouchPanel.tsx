import { useState, type FormEvent } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SAVED_LEAD_KEY = "visitorLead";

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const EMPTY_FORM: FormValues = { name: "", email: "", subject: "", message: "" };

const QUICK_TOPICS = [
  "Job Opportunity",
  "Project Inquiry",
  "Collaboration",
  "Just Saying Hi",
];

function getSavedLead(): { name?: string; email?: string } | null {
  try {
    const raw = localStorage.getItem(SAVED_LEAD_KEY);
    return raw ? (JSON.parse(raw) as { name?: string; email?: string }) : null;
  } catch {
    return null;
  }
}

function validate(values: FormValues): Partial<Record<keyof FormValues, string>> {
  const errors: Partial<Record<keyof FormValues, string>> = {};
  if (!values.name.trim()) errors.name = "Name is required.";
  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = "Enter a valid email.";
  if (!values.subject.trim()) errors.subject = "Subject is required.";
  if (!values.message.trim()) errors.message = "Message is required.";
  return errors;
}

export function GetInTouchPanel() {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [status, setStatus] = useState<{ kind: "" | "pending" | "success" | "error"; text: string }>({
    kind: "",
    text: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [savedLead] = useState(getSavedLead);

  const setField = (id: keyof FormValues, val: string) => {
    setValues((v) => ({ ...v, [id]: val }));
    if (errors[id]) setErrors((e) => ({ ...e, [id]: undefined }));
  };

  const handleAutoFill = () => {
    if (!savedLead) return;
    setValues((v) => ({
      ...v,
      name: savedLead.name || v.name,
      email: savedLead.email || v.email,
    }));
    setErrors((e) => ({ ...e, name: undefined, email: undefined }));
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      setStatus({ kind: "error", text: "Please fill in the highlighted fields." });
      return;
    }

    setSubmitting(true);
    setStatus({ kind: "pending", text: "Sending…" });

    try {
      const name = values.name.trim();
      const email = values.email.trim();
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject: values.subject.trim(),
          message: values.message.trim(),
          timestamp: new Date().toISOString(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Something went wrong sending your message.");

      try {
        localStorage.setItem(SAVED_LEAD_KEY, JSON.stringify({ name, email }));
      } catch {
        // ignore storage errors
      }

      setStatus({ kind: "success", text: "Message sent! I'll reply soon." });
      setValues(EMPTY_FORM);
    } catch (err) {
      setStatus({
        kind: "error",
        text: err instanceof Error ? err.message : "Failed to send message. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="git-wrap">
      <div className="git-header">
        <p className="contact-intro">
          Drop a quick message — I&apos;ll get back to you directly.
        </p>
        <div className="git-header-actions">
          {savedLead && (savedLead.name || savedLead.email) && (
            <button type="button" className="autofill-btn" onClick={handleAutoFill}>
              ⚡ Auto-fill
            </button>
          )}
          <span className="git-badge">
            <span className="git-dot" aria-hidden="true" />
            Replies &lt; 24h
          </span>
        </div>
      </div>

      <form className="contact-form" onSubmit={handleSubmit} autoComplete="on" noValidate>
        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label" htmlFor="git-name">
              Name
            </label>
            <input
              className="form-input"
              type="text"
              id="git-name"
              name="name"
              placeholder="Your name"
              autoComplete="name"
              required
              aria-invalid={errors.name ? "true" : "false"}
              value={values.name}
              onChange={(e) => setField("name", e.target.value)}
            />
            {errors.name && <p className="form-error" role="alert">{errors.name}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="git-email">
              Email
            </label>
            <input
              className="form-input"
              type="email"
              id="git-email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              aria-invalid={errors.email ? "true" : "false"}
              value={values.email}
              onChange={(e) => setField("email", e.target.value)}
            />
            {errors.email && <p className="form-error" role="alert">{errors.email}</p>}
          </div>
        </div>

        <div className="form-group">
          <div className="form-label-row">
            <label className="form-label" htmlFor="git-subject">
              Subject
            </label>
            <div className="topic-chips" aria-label="Quick subject templates">
              {QUICK_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className={`topic-chip${values.subject === topic ? " active" : ""}`}
                  onClick={() => setField("subject", topic)}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
          <input
            className="form-input"
            type="text"
            id="git-subject"
            name="subject"
            placeholder="Pick a topic above or type your own"
            autoComplete="off"
            required
            aria-invalid={errors.subject ? "true" : "false"}
            value={values.subject}
            onChange={(e) => setField("subject", e.target.value)}
          />
          {errors.subject && <p className="form-error" role="alert">{errors.subject}</p>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="git-message">
            Message
          </label>
          <textarea
            className="form-textarea"
            id="git-message"
            name="message"
            placeholder="Tell me about the role, project, or idea…"
            rows={4}
            required
            aria-invalid={errors.message ? "true" : "false"}
            value={values.message}
            onChange={(e) => setField("message", e.target.value)}
          />
          {errors.message && <p className="form-error" role="alert">{errors.message}</p>}
        </div>

        <div className="form-footer">
          <button type="submit" className="btn btn-primary form-submit-btn" disabled={submitting}>
            {submitting ? "Sending…" : "Send Message →"}
          </button>
          {status.text && (
            <div
              className={`form-status${status.kind ? ` form-status-${status.kind}` : ""}`}
              role="status"
              aria-live="polite"
            >
              {status.text}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
