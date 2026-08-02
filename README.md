# Teacher of the Month — Nomination, Coordinator Scoring & Principal Dashboard

**A complete, evidence-based Teacher of the Month system for schools — peer nomination, wing-coordinator classroom walkthrough scoring, objective data, and a Principal's declaration dashboard — built to eliminate popularity and recency bias from staff recognition.**

Live: https://tomnomination.netlify.app

## Why This Exists

Most "Teacher of the Month" programs quietly reward popularity or whoever did something visible recently. This system runs a structured, three-part evaluation instead:

- **Section A — Peer Nomination:** Staff nominate one colleague per wing, must confirm personal observation in at least 2 contexts, and must select exactly 3 specific weighted evidence types plus one concrete example — not a vague compliment.
- **Section B — Self-Declared Contributions:** Optional, for work that colleagues might not see directly (verified against school records by the Principal, and does not itself award points).
- **Section C — Coordinator Walkthrough Scoring:** Once nominations close, wing coordinators score the shortlisted teachers (whoever cleared quorum) on 6 classroom-practice indicators, 1–5 each.
- **Principal Dashboard:** Pulls everything from the Google Sheet, computes a weighted final score (Peer /50 + Coordinator /30 + Objective /20 = /100), applies quorum and cooldown rules so recent winners rotate out, and lets the Principal enter objective data (attendance, timely submissions, complaints) and declare the winner — which is written back to the Sheet automatically.

The whole system runs on two static HTML pages and a Google Apps Script backend — no server, no database, no hosting cost beyond Netlify's free tier.

Built and used in production at Podar International School, Jahangirabad, Surat, and released here so other CBSE and K-12 schools can adopt, adapt, or extend it.

## How It Works

- **`index.html`** — the staff-facing nomination form. Automatically shows the right sections based on the day of the month (nominations open days 1–20, scoring opens day 21 — configurable) and whether the signed-in staff member is a wing coordinator.
- **`analysis/scoring-calculator.html`** — a PIN-gated Principal dashboard. Fetches everything from the Google Sheet, computes rankings, and lets the Principal declare a winner (written back to the Sheet) or enter objective data / corrections.
- **`backend/script.gs`** — a Google Apps Script Web App that both pages talk to.

## Getting Started (For Other Schools)

1. **Fork this repository.**
2. **Set up your staff roster and coordinators:**
   - Copy `config.example.js` to `config.js` (same folder as `index.html`) and fill in your real `ROSTER` (grouped by wing) and `COORDINATORS` (name → wing + grade band).
   - Copy `analysis/config.example.js` to `analysis/config.js` similarly.
3. **Set up the Google Apps Script backend:**
   - Create a new Google Sheet.
   - Open Extensions → Apps Script, paste in `backend/script.gs`, deploy as a Web App (execute as "Me", accessible to "Anyone").
   - Copy the deployment URL into `GAS` in **both** `config.js` files.
   - Set your own `PIN_CODE` in `analysis/config.js` — this gates the Principal dashboard.
4. **Tune the rules to your school**, if needed, directly in the code:
   - `NOMINATION_CLOSE_DAY` / `SCORING_OPEN_DAY` in `index.html`
   - `QUORUM`, `MIN_SHORTLIST`, `MAX_SHORTLIST`, `COOLDOWN_MONTHS`, `MAX_TOP3` in `analysis/scoring-calculator.html`
   - The `EVIDENCES` list and their weights in `index.html` (must match `EVIDENCE_WEIGHTS` in the calculator)
5. **Deploy to Netlify:**
   - Push everything **except** `config.js` files (they're gitignored) to your fork.
   - Deploy via Netlify's Git integration, or drag-and-drop the whole folder as a manual deploy.
   - Either way, your real `config.js` files need to exist in the deployed site itself (upload them directly through Netlify, they just shouldn't be in the public Git history).

## ⚠️ A note on Netlify's manual/drag-and-drop deploy

If you deploy by dragging a folder or zip onto Netlify's Deploys page, **each deploy fully replaces the previous one** — it does not merge. If your site has multiple pages (like this one's `index.html` + `analysis/scoring-calculator.html`), always deploy the **entire folder structure in one single drag**, never one file or folder at a time, or you'll lose whatever isn't included in that particular drop.

## Data & Privacy Notes

- Real staff names, the real Apps Script URL, and the real dashboard PIN belong only in your local `config.js` files — never committed to Git, never in a public repo.
- The Principal dashboard is PIN-gated but runs entirely client-side; treat the PIN as a basic deterrent against casual access, not strong security. Keep the dashboard's URL private to coordinators and leadership.

## Contributing

Issues and pull requests are welcome. Please read our [Code of Conduct](./CODE_OF_CONDUCT.md) before participating.

## License

Released under the [MIT License](./LICENSE) — free to use, fork, and adapt for your own institution.

## Maintainer

Manish Purani — Principal, Podar International School, Jahangirabad, Surat. CBSE Resource Person & Master Trainer.

---

*This site is powered by [Netlify](https://www.netlify.com).*
