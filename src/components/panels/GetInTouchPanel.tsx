import { useState, type FormEvent } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const EMPTY_FORM: FormValues = { name: "", email: "", subject: "", message: "" };

const FIELDS: {
  id: keyof FormValues;
  label: string;
  type: "text" | "email" | "textarea";
  autoComplete: string;
}[] = [
  { id: "name", label: "Name", type: "text", autoComplete: "name" },
  { id: "email", label: "Email", type: "email", autoComplete: "email" },
  { id: "subject", label: "Subject", type: "text", autoComplete: "off" },
  { id: "message", label: "Message", type: "textarea", autoComplete: "off" },
];

function validate(values: FormValues): Partial<Record<keyof FormValues, string>> {
  const errors: Partial<Record<keyof FormValues, string>> = {};
  if (!values.name.trim()) errors.name = "Name is required.";
  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = "Enter a valid email address.";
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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      setStatus({ kind: "error", text: "Please fix the highlighted fields." });
      return;
    }

    setSubmitting(true);
    setStatus({ kind: "pending", text: "Sending your message…" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          timestamp: new Date().toISOString(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Something went wrong sending your message.");

      setStatus({ kind: "success", text: "Message sent — thanks for reaching out, I'll reply soon." });
      setValues(EMPTY_FORM);
    } catch (err) {
      setStatus({
        kind: "error",
        text: err instanceof Error ? err.message : "Failed to send message. Please try again or email me directly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <p className="contact-intro">
        Send a message directly and I&apos;ll get back to you as soon as possible.
      </p>
      <form className="contact-form" onSubmit={handleSubmit} noValidate>
        {FIELDS.map(({ id, label, type, autoComplete }) => {
          const error = errors[id];
          const inputId = `git-${id}`;
          return (
            <div key={id} className="form-group">
              <label className="form-label" htmlFor={inputId}>
                {label}
              </label>
              {type === "textarea" ? (
                <textarea
                  className="form-textarea"
                  id={inputId}
                  name={id}
                  rows={5}
                  required
                  aria-invalid={error ? "true" : "false"}
                  value={values[id]}
                  onChange={(e) => setValues((v) => ({ ...v, [id]: e.target.value }))}
                />
              ) : (
                <input
                  className="form-input"
                  type={type}
                  id={inputId}
                  name={id}
                  autoComplete={autoComplete}
                  required
                  aria-invalid={error ? "true" : "false"}
                  value={values[id]}
                  onChange={(e) => setValues((v) => ({ ...v, [id]: e.target.value }))}
                />
              )}
              <p className="form-error" role="alert">
                {error ?? ""}
              </p>
            </div>
          );
        })}

        <button type="submit" className="btn btn-primary form-submit-btn" disabled={submitting}>
          {submitting ? "Sending…" : "Send Message"}
        </button>
        <div
          className={`form-status${status.kind ? ` form-status-${status.kind}` : ""}`}
          role="status"
          aria-live="polite"
        >
          {status.text}
        </div>
      </form>
    </>
  );
}
