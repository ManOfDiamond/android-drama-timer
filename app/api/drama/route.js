import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import {
  getDrama,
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

export const dynamic = "force-dynamic";

// GET: returns the current drama state (handy for checking what's live)
export async function GET() {
  const drama = await getDrama();
  return NextResponse.json(drama);
}

// POST: updates the drama state. Requires a matching secret token.
//
// Example:
// curl -X POST https://your-site.vercel.app/api/drama \
//   -H "Content-Type: application/json" \
//   -H "Authorization: Bearer YOUR_SECRET" \
//   -d '{"dramaNumber": 2, "lastDramaDateIST": "2026-07-15 20:02:00"}'
export async function POST(request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const failKey = `drama:authfail:${ip}`;

  // Count the attempt before checking the secret, so a burst of parallel
  // guesses cannot all get through before the count goes up.
  if (redis) {
    const [, attempts] = await redis
      .multi()
      .set(failKey, 0, { nx: true, ex: WINDOW_SECONDS })
      .incr(failKey)
      .exec();
    if (attempts > MAX_FAILURES) {
      return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
    }
  }

  const expectedSecret = process.env.DRAMA_ADMIN_SECRET;
  const authHeader = request.headers.get("authorization") || "";
  const providedSecret = authHeader.replace(/^Bearer\s+/i, "").trim();

  if (!expectedSecret || !safeEqual(providedSecret, expectedSecret)) {
    if (!expectedSecret) console.error("DRAMA_ADMIN_SECRET is not set.");
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  // Only failed attempts should count against the caller.
  if (redis) await redis.del(failKey);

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
    !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(lastDramaDateIST.trim())
  ) {
    return NextResponse.json(
      { error: "lastDramaDateIST must be in the format 'YYYY-MM-DD HH:mm:ss'." },
      { status: 400 }
    );
  }

  if (sourceUrl !== undefined && !isValidSourceUrl(sourceUrl)) {
    return NextResponse.json(
      { error: "sourceUrl must be a valid HTTP or HTTPS URL." },
      { status: 400 }
    );
  }

  try {
    const updated = await setDrama({
      dramaNumber,
      lastDramaDateIST: lastDramaDateIST.trim(),
      sourceUrl: typeof sourceUrl === "string" ? sourceUrl.trim() : undefined,
    });

    return NextResponse.json({ ok: true, drama: updated });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
