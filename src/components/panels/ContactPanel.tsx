import type { ContactMethod } from "../../types/portfolio";
import { safeExternalUrl } from "../../services/url";

export function ContactPanel({ methods }: { methods: ContactMethod[] }) {
  return (
    <div className="contact-action-list">
      {methods.map((item) => {
        const href = safeExternalUrl(item.href, true);
        if (!href) return null;
        return (
          <a
            key={item.label}
            className="contact-action"
            href={href}
            {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
          >
            <div>
              <div className="ca-label">{item.label}</div>
              <div className="ca-value">{item.value}</div>
            </div>
            <span className="ca-arrow">↗</span>
          </a>
        );
      })}
    </div>
  );
}
