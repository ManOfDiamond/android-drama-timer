const SECOND = 1000;
const MINUTE = SECOND * 60;
const HOUR = MINUTE * 60;
const DAY = HOUR * 24;
const WEEK = DAY * 7;

// Parses a "YYYY-MM-DD HH:mm:ss" string as IST.
export function parseIST(istString) {
  const isoLike = istString.trim().replace(" ", "T") + "+05:30";
  return new Date(isoLike).getTime();
}

// True only for a real date and time written as "YYYY-MM-DD HH:mm:ss".
export function isValidIST(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) {
    return false;
  }
  // Date turns 30 February into March, so check that nothing moved.
  const isoLike = value.replace(" ", "T");
  const date = new Date(`${isoLike}Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(isoLike);
}

// Calculates elapsed time from the given IST date.
export function getElapsed(fromDateIST) {
  const now = Date.now();
  const start = parseIST(fromDateIST);
  const totalMs = Math.max(0, now - start);
  let diff = totalMs;

  const weeks = Math.floor(diff / WEEK);
  diff -= weeks * WEEK;

  const days = Math.floor(diff / DAY);
  diff -= days * DAY;

  const hours = Math.floor(diff / HOUR);
  diff -= hours * HOUR;

  const minutes = Math.floor(diff / MINUTE);
  diff -= minutes * MINUTE;

  const seconds = Math.floor(diff / SECOND);

  return { weeks, days, hours, minutes, seconds, totalMs };
}

// Red means the latest drama happened less than 24 hours ago.
export function getDramaColor(totalMs) {
  return totalMs < DAY ? "red" : "green";
}