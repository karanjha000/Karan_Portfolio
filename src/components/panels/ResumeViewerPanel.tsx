import { RESUME_CONFIG } from "../../data/profile";

export function ResumeViewerPanel() {
  return (
    <div className="resume-frame-wrap">
      <iframe
        src={RESUME_CONFIG.url}
        title={RESUME_CONFIG.viewerTitle}
        className="resume-frame"
      />
    </div>
  );
}
