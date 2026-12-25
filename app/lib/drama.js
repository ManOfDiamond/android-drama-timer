import { Redis } from "@upstash/redis";
import { isValidIST } from "./time";

// Reads standard Upstash/Vercel KV env vars. Works whether the DB was
// provisioned via Vercel's Upstash integration (KV_REST_API_*) or a
// standalone Upstash account (UPSTASH_REDIS_REST_*).
// A URL only works with the token from the same pair, so they are never mixed.
const credentials = [
  [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
  [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
];
const [url, token] = credentials.find(([url, token]) => url && token) ?? [];
// If anything is filled in, Redis was meant to be used.
const wantsRedis = credentials.flat().some(Boolean);

// Without a limit, a Redis that never replies would stall every request.
const REDIS_TIMEOUT_MS = 5000;

function createRedis() {
  if (!url || !token) return null;
  try {
    return new Redis({
      url,
      token,
      signal: () => AbortSignal.timeout(REDIS_TIMEOUT_MS),
    });
  } catch (err) {
    console.error("Redis is misconfigured:", err);
    return null;
  }
}

export const redis = createRedis();

const DRAMA_KEY = "drama:latest";
export function isValidSourceUrl(value) {
  if (typeof value !== "string") return false;

  try {
    const url = new URL(value.trim());

    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      url.hostname.length > 0
    );
  } catch {
    return false;
  }
}


const DEFAULT_DRAMA = {
  dramaNumber: 1,
  lastDramaDateIST: "2026-07-10 00:00:00",
};

function isValidDrama(value) {
  return (
    Number.isFinite(value?.dramaNumber) &&
    typeof value.lastDramaDateIST === "string" &&
    isValidIST(value.lastDramaDateIST.trim())
  );
}

// Like getDrama(), but throws when Redis cannot be reached.
export async function readDrama() {
  if (!redis) {
    if (wantsRedis) {
      throw new Error("Redis is misconfigured. Check the URL and the token.");
    }
    // No DB configured yet — fall back to a sane default so the site
    // still renders instead of crashing.
    return DEFAULT_DRAMA;
  }
  const data = await redis.get(DRAMA_KEY);
  if (!data) {
    return DEFAULT_DRAMA;
  }
  if (!isValidDrama(data)) {
    console.error("Stored drama data is malformed, using the default.");
    return DEFAULT_DRAMA;
  }
  // A bad source link is dropped on its own, so the rest still shows.
  const { sourceUrl, ...drama } = data;
  return isValidSourceUrl(sourceUrl) ? data : drama;
}

export async function getDrama() {
  try {
    return await readDrama();
  } catch (err) {
    console.error("Could not read from Redis:", err);
    return DEFAULT_DRAMA;
  }
}

export async function setDrama({ dramaNumber, lastDramaDateIST, sourceUrl }) {
  if (!redis) {
    throw new Error("Redis is not configured. Set KV_REST_API_URL and KV_REST_API_TOKEN.");
  }
  const value = { dramaNumber, lastDramaDateIST, sourceUrl };
  await redis.set(DRAMA_KEY, value);
  return value;
}
