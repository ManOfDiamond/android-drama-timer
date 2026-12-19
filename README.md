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

The current drama state (`dramaNumber`, `lastDramaDateIST`, and `sourceUrl`) is stored as a
single JSON value under the key `drama:latest` in Redis. The `sourceUrl` field is optional
and contains the original drama source URL when provided. The homepage reads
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

## Source Links

Each recorded drama can include a source URL so visitors can
verify the original discussion or announcement.

- Source URLs must use HTTP or HTTPS.
- Invalid URLs and unsupported protocols are rejected by the API.
- A "View Original Source" link appears below the drama timestamp
  when a source URL is available.
- The link opens the original source in a new browser tab.
- The link is hidden when no source URL has been provided.
