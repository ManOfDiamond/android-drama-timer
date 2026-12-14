# Contributing to android-drama-timer

Thanks for your interest in contributing! This is a small Next.js (App Router) site that shows a live, color-coded counter since the last "drama," backed by a single Redis key (via Upstash/Vercel KV) and a secret-protected API route for logging a new incident.

## Code of Conduct

Be respectful, be patient with beginners, and keep discussion focused on the work. Harassment or personal attacks will get you removed from the project.

## Labels

Issues are tagged along three axes:

- **Difficulty:** `easy`, `medium`, or `hard`. Pick based on your comfort level, not just to grab something quick.
- **Type:** `enhancement`, `bug`, or `security`. A `security` label means it's a known, scoped piece of hardening work and safe to discuss and work on in the open, unlike an undisclosed vulnerability (see "Reporting bugs" below).
- **Program:** issues tagged `osdc-woc` are part of Winter of Code; issues with no such tag are open to anyone, any time, not tied to the program.

## Before you start

- Check the Issues tab for something labeled `easy` if you're new.
- If you want to work on something not yet filed, open an issue first describing the scope so a maintainer can weigh in before you invest time.
- A few starter issues if you're looking for where to begin:
  - `feat: Add Short Drama Description` [#2]
  - `feat: Add Source Link for Recorded Drama` [#3]
  - `feat: Add favicon, metadata, and Open Graph image for sharing` [#7]

## Local setup

You'll need a Redis instance, the free tier of [Upstash](https://upstash.com) works well for local dev.

1. **Fork** this repository to your own GitHub account (the "Fork" button, top right of the repo page). You don't have push access to `ManOfDiamond/android-drama-timer` directly, so all work happens on your fork.
2. Clone **your fork**, not the original:

```bash
git clone https://github.com/<your-username>/android-drama-timer
cd android-drama-timer

# optional but recommended: track the original repo as "upstream" so you can pull in new changes later
git remote add upstream https://github.com/ManOfDiamond/android-drama-timer
```

3. Set up and run the app:

```bash
npm install
cp .env.example .env.local       # add KV_REST_API_URL, KV_REST_API_TOKEN, DRAMA_ADMIN_SECRET

npm run dev
```

Open `http://localhost:3000`. To log a test drama locally:

```bash
curl -X POST http://localhost:3000/api/drama \
  -H "Authorization: Bearer <your DRAMA_ADMIN_SECRET>" \
  -H "Content-Type: application/json" \
  -d '{"dramaNumber": 1, "lastDramaDateIST": "2026-12-14 10:00:00"}'
```

## Project layout

- `app/page.js`, renders the main timer page.
- `app/DramaTimer.js`, the client component: parses the IST timestamp, computes elapsed time, re-renders every second.
- `app/api/drama/route.js`, GET (read current state) and POST (log a new drama, secret-protected) handlers.
- `app/lib/drama.js`, shared helpers (Redis read/write, defaults).
- `app/globals.css`, styling.

## Making changes

- **Touching the Redis schema** (e.g. adding a description or source-link field to each entry): update both the read path in `app/lib/drama.js` and the POST validation in `app/api/drama/route.js` together, and consider backward compatibility for existing stored entries (older entries won't have the new field).
- **Touching the timer logic** in `DramaTimer.js`: `parseIST`/`getElapsed` are pure functions with real edge cases (IST offset, day/week rollovers), test around midnight/day boundaries if you change them.
- **Touching the API route:** keep the secret check constant-time if you modify it, and don't relax the `Bearer` auth requirement on POST.
- Branch names: `feature/drama-history`, `fix/timer-day-rollover`, `chore/nextjs-upgrade`. Create the branch on your fork, not on the original repo.

## Submitting a pull request

1. Push your branch to **your fork** (`git push origin <branch-name>`), then open a PR from your fork's branch against `ManOfDiamond/android-drama-timer`'s `master` branch, referencing the issue with `Fixes #N`. GitHub's "Compare & pull request" button after a push sets this up correctly by default.
2. Confirm you tested both the GET (page load) and POST (logging a new drama via curl) paths locally.
3. Screenshots for any UI change are appreciated, especially since this is a mostly-visual project.
4. There's no automated test suite yet, so describe what you verified by hand in the PR description.

## Reporting bugs

Open an issue with your Node version, steps to reproduce, and the exact error (browser console and/or terminal output). If a gap is already covered by an open issue (including ones labeled `security`), it's fine to discuss and work on it in the open. If you find a **new**, undisclosed way to log a drama entry without the correct `DRAMA_ADMIN_SECRET`, don't open a public issue for it; contact a maintainer directly so it can be fixed before the details are visible to everyone.

---

## Winter of Code contributors

This project participates in **Winter of Code** by **OSDC**. A few extra rules apply if you're contributing under that program:

- You must claim an issue on [woc.osdc.dev](https://woc.osdc.dev) before you start working on it. A claim made only in a GitHub comment doesn't count.
- Wait for your claim to be approved by a mentor before you begin; starting work before approval risks it being rejected or given to someone else.
- Every PR must mention **"Fixes #x"** (with the real issue number) in its description, so it links correctly and closes the issue automatically on merge.
