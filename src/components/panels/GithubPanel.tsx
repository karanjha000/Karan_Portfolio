import { SITE_META } from "../../data/profile";
import type { GithubActivityData } from "../../types/portfolio";

interface GithubPanelProps {
  ghData: GithubActivityData;
  ghLoaded: boolean;
  level: "overview" | "detail";
  onViewDetail: () => void;
}

const LEGEND_ALPHAS = [0.15, 0.4, 0.7, 1];

function timeAgo(dateStr: string): string {
  const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
  if (days < 1) return "today";
  if (days === 1) return "1d ago";
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function Heatmap({ weeks }: { weeks: number[][] }) {
  const maxVal = Math.max(1, ...weeks.flat());
  return (
    <div className="github-heatmap">
      {weeks.map((week, wi) => (
        <div key={wi} className="week">
          {week.map((count, di) => {
            const intensity = count === 0 ? 0.12 : 0.3 + 0.7 * (count / maxVal);
            return (
              <div
                key={di}
                className="day"
                style={{ background: `rgba(59, 130, 246, ${intensity})` }}
                title={`${count} commit${count === 1 ? "" : "s"}`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function GithubPanel({ ghData, ghLoaded, level, onViewDetail }: GithubPanelProps) {
  if (!ghLoaded) {
    return <p className="panel-note">Loading live GitHub data…</p>;
  }

  if (ghData.apiUnavailable) {
    return (
      <p className="panel-note">
        GitHub data is unavailable right now (the API request failed or was rate-limited). This isn&apos;t zero
        activity — it&apos;s just unreachable at the moment. Please try again shortly, or view the profile directly
        on{" "}
        <a href={SITE_META.githubProfileUrl} target="_blank" rel="noreferrer" className="panel-accent-link">
          GitHub
        </a>
        .
      </p>
    );
  }

  if (level === "overview") {
    const primaryStats = [
      ["Current Streak", ghData.commitDataAvailable ? `${ghData.currentStreak}d` : "—"],
      ["Commits (1yr)", ghData.commitDataAvailable ? ghData.totalCommits : "—"],
      ["Public Repos", ghData.profile ? ghData.profile.public_repos : "—"],
    ];

    return (
      <>
        <p className="gh-section-label">Contribution Graph</p>
        <Heatmap weeks={ghData.weeksMatrix ? ghData.weeksMatrix.slice(-18) : []} />

        <p className="gh-section-label">Commit Activity</p>
        <div className="gh-stat-row">
          {primaryStats.map(([label, value]) => (
            <div key={label} className="gh-stat primary">
              <div className="gh-stat-value">{value}</div>
              <div className="gh-stat-label">{label}</div>
            </div>
          ))}
        </div>

        <div className="gh-detail-btn-wrap">
          <button type="button" className="btn btn-outline btn-sm" onClick={onViewDetail}>
            View Detailed Activity
          </button>
        </div>
      </>
    );
  }

  const secondaryStats = [
    ["Longest Streak", ghData.commitDataAvailable ? `${ghData.longestStreak}d` : "—"],
    ["Active Repos", ghData.activeRepos],
    ["Pull Requests", ghData.pullRequests ?? "—"],
    ["Issues", ghData.issues ?? "—"],
  ];

  const topLanguages = Object.entries(ghData.languageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  return (
    <>
      <p className="gh-section-label">Contribution Graph — Past Year</p>
      <Heatmap weeks={ghData.weeksMatrix || []} />
      <div className="gh-legend">
        <span>Less</span>
        {LEGEND_ALPHAS.map((alpha) => (
          <span key={alpha} className="legend-box" style={{ background: `rgba(59,130,246,${alpha})` }} />
        ))}
        <span>More</span>
      </div>

      <p className="gh-section-label">Repository &amp; Contribution Stats</p>
      <div className="gh-secondary-row">
        {secondaryStats.map(([label, value]) => (
          <div key={label} className="gh-secondary-stat">
            <div className="gh-secondary-value">{value}</div>
            <div className="gh-secondary-label">{label}</div>
          </div>
        ))}
      </div>

      <p className="gh-section-label">Recent Activity</p>
      <div className="recent-activity-list">
        {ghData.recentActivity.length ? (
          ghData.recentActivity.map((a, i) => (
            <div key={`${a.repo}-${a.date}-${i}`} className="recent-activity-item">
              <span className="recent-activity-repo">
                {a.repo} — {a.commits !== null ? `${a.commits} commit${a.commits === 1 ? "" : "s"}` : "pushed"}
              </span>
              <span className="recent-activity-meta">{timeAgo(a.date)}</span>
            </div>
          ))
        ) : (
          <p className="panel-subnote">No recent public push activity.</p>
        )}
      </div>

      <p className="gh-section-label">Languages</p>
      <div className="lang-list">
        {topLanguages.length ? (
          topLanguages.map(([lang]) => (
            <span key={lang} className="lang-pill">
              {lang}
            </span>
          ))
        ) : (
          <span className="lang-pill">Not available</span>
        )}
      </div>
    </>
  );
}
