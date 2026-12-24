import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import {
  readDrama,
  setDrama,
  isValidSourceUrl,
  redis,
} from "../../lib/drama";

const MAX_FAILURES = 5;
const WINDOW_SECONDS = 60;

function safeEqual(a, b) {
  const hash = (value) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

// Rejects dates that do not exist, such as month 99 or 30 February.
function isRealDateTime(value) {
  const isoLike = value.replace(" ", "T");
  const date = new Date(`${isoLike}Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(isoLike);
}

export const dynamic = "force-dynamic";

// GET: returns the current drama state (handy for checking what's live)
export async function GET() {
  try {
    return NextResponse.json(await readDrama());
  } catch (err) {
    console.error("Could not read from Redis:", err);
    return NextResponse.json(
      { error: "Storage is unreachable." },
      { status: 503 }
    );
  }
}

// POST: updates the drama state. Requires a matching secret token.
//
// Example:
// curl -X POST https://your-site.vercel.app/api/drama \
//   -H "Content-Type: application/json" \
//   -H "Authorization: Bearer YOUR_SECRET" \
//   -d '{"dramaNumber": 2, "lastDramaDateIST": "2026-07-15 20:02:00"}'
async function updateDrama(request) {
  // Failed attempts are counted in Redis. Without it there is no limit to
  // enforce, so refuse the request instead of checking secrets unprotected.
  if (!redis) {
    console.error("Redis is not configured, so POST /api/drama is disabled.");
    return NextResponse.json({ error: "Service unavailable." }, { status: 503 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const failKey = `drama:authfail:${ip}`;

  const expectedSecret = process.env.DRAMA_ADMIN_SECRET;
  const authHeader = request.headers.get("authorization") || "";
  const providedSecret = authHeader.replace(/^Bearer\s+/i, "").trim();

  if (!expectedSecret || !safeEqual(providedSecret, expectedSecret)) {
    if (!expectedSecret) console.error("DRAMA_ADMIN_SECRET is not set.");
    // INCR is atomic, so parallel guesses each get their own number and
    // cannot all slip under the limit.
    const [, failures] = await redis
      .multi()
      .set(failKey, 0, { nx: true, ex: WINDOW_SECONDS })
      .incr(failKey)
      .exec();
    if (failures > MAX_FAILURES) {
      return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
    }
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  // The correct secret is never blocked, and it clears earlier failures.
  await redis.del(failKey);

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { dramaNumber, lastDramaDateIST, sourceUrl } = body ?? {};

  if (typeof dramaNumber !== "number" || !Number.isFinite(dramaNumber)) {
    return NextResponse.json(
      { error: "dramaNumber must be a number." },
      { status: 400 }
    );
  }

  if (
    typeof lastDramaDateIST !== "string" ||
    !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(lastDramaDateIST.trim()) ||
    !isRealDateTime(lastDramaDateIST.trim())
  ) {
    return NextResponse.json(
      { error: "lastDramaDateIST must be a real date in the format 'YYYY-MM-DD HH:mm:ss'." },
      { status: 400 }
    );
  }

  if (sourceUrl !== undefined && !isValidSourceUrl(sourceUrl)) {
    return NextResponse.json(
      { error: "sourceUrl must be a valid HTTP or HTTPS URL." },
      { status: 400 }
    );
  }

  const updated = await setDrama({
    dramaNumber,
    lastDramaDateIST: lastDramaDateIST.trim(),
    sourceUrl: typeof sourceUrl === "string" ? sourceUrl.trim() : undefined,
  });

  return NextResponse.json({ ok: true, drama: updated });
}

export async function POST(request) {
  try {
    return await updateDrama(request);
  } catch (err) {
    console.error("Could not update the drama:", err);
    return NextResponse.json(
      { error: "Storage is unreachable." },
      { status: 503 }
    );
  }
}
