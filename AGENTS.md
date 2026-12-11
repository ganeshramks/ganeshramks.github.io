# UI Verification & Playwright Test Architecture

This is a static HTML/CSS/JS site with no build step. All UI verification is
done through a reusable Playwright test suite — never through ad-hoc scripts.

## Git Hygiene
- Before making any edits for a new task, ensure you are on `main` synced with `origin/main` (`git checkout main && git pull --ff-only origin main`) so every PR starts cleanly from the latest code without stale branch conflicts.


## Rules

- **Never write throwaway verification scripts** in `/tmp` or elsewhere. All
  browser verification lives in the committed Playwright suite.
- **For any HTML, CSS, or JS change:**
  1. Update the Page Object Model in `tests/pages/PortfolioPage.js` with any
     new/changed locators and interaction helpers.
  2. Add or update a spec in `tests/specs/<feature>.spec.js` covering the
     change. Every spec must assert zero `console` errors and zero
     `pageerror` exceptions.
- **Run & report:**
  1. Run `npx playwright test` (the config auto-starts
     `python3 -m http.server 4000` via `webServer`).
  2. Verify all specs pass with zero console/page errors.
  3. Report the exact paths to the saved `.webm` videos under `test-results/`
     (video is recorded for every test — see `playwright.config.js`).

## Pull Request Workflow
- ** If HTML, CSS, or JS files (`*.html`, `assets/**/*.css`, `assets/**/*.js`) changed:**
  After `npx playwright test` passes, run `./scripts/create-pr.sh "<PR Title>" "<PR Summary>" <path/to/feature1.webm> [path/to/feature2.webm ...]` (pass ONLY the `.webm` files from `test-results/` for the newly built feature specs, excluding `smoke.spec.js`).
- **If NO HTML, CSS, or JS files changed** (e.g., `README.md`, `AGENTS.md`, `scripts/`, or config files only):
  Do NOT run `npx playwright test`. Run `./scripts/create-pr.sh "<PR Title>" "<PR Summary>"` with no video arguments.


*(Ignore legacy missing image `404` console messages if any exist, and do not curl `mailto:`, `skype:`, or `facetime-audio:` links.)*


## Layout

- `index.html` — main single-page portfolio (assets live under `assets/`).
- `playwright.config.js` — test runner config (base URL, viewport, slowMo,
  video recording, local web server).
- `tests/pages/PortfolioPage.js` — Page Object Model for the site.
- `tests/specs/*.spec.js` — feature specs (e.g. `smoke.spec.js`,
  `back-to-top.spec.js`).
- `test-results/` — Playwright output, including per-test `.webm` videos
  (git-ignored).
