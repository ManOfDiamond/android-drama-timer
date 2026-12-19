"use client";

import { useEffect, useState } from "react";
import { getElapsed, getDramaColor } from "./lib/time";

export default function DramaTimer({
  lastDramaDateIST,
  dramaNumber,
  sourceUrl,
  siteCreatedDate,
}) {
  const [elapsed, setElapsed] = useState(() => getElapsed(lastDramaDateIST));

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(getElapsed(lastDramaDateIST));
    }, 1000);
    return () => clearInterval(interval);
  }, [lastDramaDateIST]);

  const colorClass = getDramaColor(elapsed.totalMs);
  const isRecent = colorClass === "red";

  const siteCreated = new Date(siteCreatedDate);
  const formattedSiteDate = siteCreated.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <main className={`card ${colorClass}`}>
      <div className="eyebrow">Android Community Drama Watch</div>
      <h1 className="headline">
        Last drama in the Android community happened
      </h1>
      <div className="ist-stamp">At {lastDramaDateIST} IST</div>

      {sourceUrl && (
        <div className="source-link">
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View the original drama source (opens in a new tab)"
          >
            <span>View Original Source</span>
            <span className="source-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      )}

      <div className="timer-grid">
        <div className="unit">
          <div className="unit-value">{elapsed.weeks}</div>
          <div className="unit-label">Weeks</div>
        </div>
        <div className="unit">
          <div className="unit-value">{elapsed.days}</div>
          <div className="unit-label">Days</div>
        </div>
        <div className="unit">
          <div className="unit-value">{elapsed.hours}</div>
          <div className="unit-label">Hours</div>
        </div>
        <div className="unit">
          <div className="unit-value">{elapsed.minutes}</div>
          <div className="unit-label">Minutes</div>
        </div>
        <div className="unit">
          <div className="unit-value">{elapsed.seconds}</div>
          <div className="unit-label">Seconds</div>
        </div>
      </div>

      <div className={`status-line ${isRecent ? "pulse" : ""}`}>
        {isRecent ? "⚠️ Still fresh. Touch grass." : "✅ It's been calm... for now."}
      </div>

      <div className="footer">
        <div className="drama-count">
          Total dramas logged: <strong>{dramaNumber}</strong>
        </div>
        <div className="since">Tracking since {formattedSiteDate}</div>
      </div>
    </main>
  );
}
