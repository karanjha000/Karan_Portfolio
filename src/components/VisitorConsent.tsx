interface Props {
  onAccept: () => void;
  onDecline: () => void;
}

/** Simple one-step consent banner. No form — visitor just accepts or declines. */
export function VisitorConsent({ onAccept, onDecline }: Props) {
  return (
    <div className="consent-backdrop">
      <div className="consent-card" role="dialog" aria-modal="true" aria-label="Visitor consent">
        <div className="consent-icon">👋</div>
        <h2 className="consent-title">Hey there!</h2>
        <p className="consent-body">
          Karan Jha would like to know who's visiting his portfolio so he can reach
          out about collaborations, job opportunities, or projects.
        </p>
        <p className="consent-note">
          If you accept, some basic visit information will be shared. No personal
          data is required from you — this is entirely automated.
        </p>
        <div className="consent-actions">
          <button className="btn btn-primary" onClick={onAccept}>
            Accept
          </button>
          <button className="btn btn-outline" onClick={onDecline}>
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
