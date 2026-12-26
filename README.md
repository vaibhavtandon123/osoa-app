# OSOA Desk

Event management app for One State One Artist (OSOA), Paint with Prakash (PWP) and Workshops.
Frontend hosted on **Cloudflare Pages**; backend runs on **Google Apps Script** (data in a Google Sheet in Drive: `My Apps / OSOA Desk`).

## How it fits together
- `index.html` — the whole app (served by Cloudflare Pages). Works as an installable app (PWA) on iPhone, iPad, Android and desktop.
- `functions/api.js` — Pages Function at `/api` that forwards app calls to Apps Script. The Apps Script URL is the `APPS_SCRIPT_URL` environment variable in the Cloudflare Pages project (not in this repo).
- `qr.js` — QR code generator (MIT, Kazuhiko Arase) loaded on demand for artist QR codes.
- `functions/img.js` — cached image endpoint `/img?id=…` (only serves images inside the app's Drive folder).
- `apps-script/Code.gs.txt` — the Apps Script backend. The live project pulls it from here by itself (see Updating).
- `sw.js` — offline helper: keeps the app on the device so it opens without internet (newest version whenever online).
- `version.json` — the current app version. **Change it together with `VERSIONS` in `index.html` on every release**, so open apps update themselves.
- `fonts/` — the Inter font, served with the app (works offline).

## Roles
- **Super admin** — all events, create events, programs (desk name, colour, logo), people.
- **Event admin** — everything inside one event.
- **Project Lead** — leads a team: members, positions, volunteer approvals, team access.
- **Assistant Project Lead (APL)** — adds/removes team members and manages team tasks.
- **Coordinator** — manages team tasks. **Senior Volunteer** — title and badge.
- **Volunteer** — check-in, artist list, own tasks, announcements.
- **Artist** — registration, status, updates, schedule.
- **Guest** — public event page, no login.

## Security setting: PROXY_KEY
The backend only answers calls that come through Cloudflare when both sides know the same secret.
1. Cloudflare Pages › osoa-app › Settings › Variables and Secrets › add `PROXY_KEY` (type Secret) › Save › Deployments › Retry deployment.
2. Then Apps Script › Project Settings › Script properties › add `PROXY_KEY` with exactly the same value › Save.
Always do Cloudflare first, then Apps Script, or the app stops working until both match.

## Updating
Push to `main` → Cloudflare Pages auto-deploys the frontend. No copy-paste.
Backend: push `apps-script/Code.gs.txt` with a higher `APP_VERSION` → within 5 minutes the Apps Script project replaces its own code and moves the live web app deployment to the new version (same link). Code with a syntax error is skipped.
One-time setup (already needed only once): Apps Script API on at script.google.com/home/usersettings; add the `oauthScopes` list to `appsscript.json`; run `setupAutoUpdate` once and allow. Status: App settings › Backend auto update (Developer).
