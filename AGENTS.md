# UI Verification & Playwright Test Architecture

This is a static HTML/CSS/JS site with no build step. All UI verification is
done through a reusable Playwright test suite — never through ad-hoc scripts.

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
After `npx playwright test` passes for new feature(s):
1. Create a feature branch (`git checkout -b feat/<name>`) and commit code + `tests/`.
2. Run `./scripts/create-pr.sh "<PR Title>" <path/to/feature1.webm> [path/to/feature2.webm ...]` (pass ONLY the `.webm` files from `test-results/` for the newly built feature specs, excluding `smoke.spec.js`).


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
