"use client";

import { useEffect, useState } from "react";

// Parses a "YYYY-MM-DD HH:mm:ss" string as IST (UTC+5:30) and returns a UTC epoch ms timestamp.
function parseIST(istString) {
  const isoLike = istString.trim().replace(" ", "T") + "+05:30";
  return new Date(isoLike).getTime();
}

function getElapsed(fromDateIST) {
  const now = Date.now();
  const start = parseIST(fromDateIST);
  let diff = Math.max(0, now - start);

  const second = 1000;
  const minute = second * 60;
  const hour = minute * 60;
  const day = hour * 24;
  const week = day * 7;

  const weeks = Math.floor(diff / week);
  diff -= weeks * week;
  const days = Math.floor(diff / day);
  diff -= days * day;
  const hours = Math.floor(diff / hour);
  diff -= hours * hour;
  const minutes = Math.floor(diff / minute);
  diff -= minutes * minute;
  const seconds = Math.floor(diff / second);

  const totalMs = now - start;

  return { weeks, days, hours, minutes, seconds, totalMs };
}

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

  const isRecent = elapsed.totalMs < 24 * 60 * 60 * 1000;
  const colorClass = isRecent ? "red" : "green";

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
