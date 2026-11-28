import { useState } from "react";

interface LeadForm {
  name: string;
  email: string;
}

interface Props {
  onAccept: (lead: LeadForm | null) => void;
  onDecline: () => void;
}

/** Consent + lead‑capture popup shown once per session. */
export function VisitorConsent({ onAccept, onDecline }: Props) {
  const [step, setStep] = useState<"consent" | "form">("consent");
  const [form, setForm] = useState<LeadForm>({ name: "", email: "" });

  const handleAccept = () => setStep("form");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAccept({ name: form.name.trim(), email: form.email.trim() });
  };

  const handleSkipForm = () => onAccept(null);

  return (
    <div className="consent-backdrop">
      <div className="consent-card" role="dialog" aria-modal="true">
        {step === "consent" ? (
          <>
            <div className="consent-icon">👋</div>
            <h2 className="consent-title">Hey there!</h2>
            <p className="consent-body">
              Karan Jha would love to know who's visiting his portfolio. If you're
              open to it, he'd like to collect a few details so he can reach out
              regarding collaborations, job opportunities, or projects.
            </p>
            <p className="consent-note">
              Sharing is completely optional. You can decline at any time.
            </p>
            <div className="consent-actions">
              <button className="btn btn-primary" onClick={handleAccept}>
                Sure, I'm happy to share
              </button>
              <button className="btn btn-outline" onClick={onDecline}>
                No thanks
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="consent-title">Just a few details</h2>
            <p className="consent-body">
              Fill in what you're comfortable sharing — both fields are optional.
            </p>
            <form className="consent-form" onSubmit={handleSubmit}>
              <label className="consent-label">
                Name
                <input
                  className="consent-input"
                  type="text"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  autoFocus
                />
              </label>
              <label className="consent-label">
                Email
                <input
                  className="consent-input"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                />
              </label>
              <div className="consent-actions">
                <button className="btn btn-primary" type="submit">
                  Send details
                </button>
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={handleSkipForm}
                >
                  Skip
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
