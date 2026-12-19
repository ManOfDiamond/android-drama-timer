# Android Community Drama Timer

[![CI](https://github.com/ManOfDiamond/android-drama-timer/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/ManOfDiamond/android-drama-timer/actions/workflows/ci.yml)

A tiny dark-themed site that shows how long it's been since the last
Android community drama, updating live down to the second.

- 🔴 Red timer if the last drama was less than 24 hours ago
- 🟢 Green timer otherwise
- Shows total drama count since the site's creation (10 July 2026)
- Timestamps are entered in **IST**
- Data lives in **Redis (Upstash / Vercel KV)** — no GitHub commits needed to update it

## How it works

The current drama state (`dramaNumber` and `lastDramaDateIST`) is stored as a
single JSON value under the key `drama:latest` in Redis. The homepage reads
it fresh on every request (no caching), so updates show up basically
instantly — no redeploy required.
## Testing

This project uses [Vitest](https://vitest.dev/) for unit testing.

### Run tests

Install dependencies:

```bash
npm install
```

Run all unit tests:

```bash
npm test
```

The tests cover:
- IST to UTC timestamp conversion (`parseIST`)
- Elapsed time calculation (`getElapsed`)
- Timer colour threshold around 24 hours (`getDramaColor`)

### Run linting

```bash
npm run lint
```
