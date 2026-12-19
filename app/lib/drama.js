import { Redis } from "@upstash/redis";

// Reads standard Upstash/Vercel KV env vars. Works whether the DB was
// provisioned via Vercel's Upstash integration (KV_REST_API_*) or a
// standalone Upstash account (UPSTASH_REDIS_REST_*).
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis = url && token ? new Redis({ url, token }) : null;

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

export async function getDrama() {
  if (!redis) {
    // No DB configured yet — fall back to a sane default so the site
    // still renders instead of crashing.
    return DEFAULT_DRAMA;
  }
  const data = await redis.get(DRAMA_KEY);
  if (!data) {
    return DEFAULT_DRAMA;
  }
  return data;
}

export async function setDrama({ dramaNumber, lastDramaDateIST, sourceUrl }) {
  if (!redis) {
    throw new Error("Redis is not configured. Set KV_REST_API_URL and KV_REST_API_TOKEN.");
  }
  const value = { dramaNumber, lastDramaDateIST, sourceUrl };
  await redis.set(DRAMA_KEY, value);
  return value;
}
