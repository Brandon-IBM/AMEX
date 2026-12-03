# American Express Demo

A compact, static conversation aid: three possible workflows, nine synthetic cases,
six shared stages, and an explicit human-review boundary. This is not a product
offering or an approved American Express implementation.

## Run locally

Use Node.js 24 LTS and npm.

```sh
npm ci
npm run dev
npm run test
npm run build
npm run preview
```

Browser checks require a one-time installation:

```sh
npx playwright install chromium
npm run test:e2e
```

Playwright starts its own local Vite server on port 4173. Production output is in
`dist/`. No backend, credentials, external fonts, analytics, or runtime data
requests are used. Public context links open only when explicitly selected.

## Use the demonstration

Start at PAY-101. Select local evidence in Sources, inspect it in Case, and use
Next or Play to reveal deterministic Checks. Play advances every 1.8 seconds;
manual navigation, workflow/case changes, dialogs, and backgrounding pause it.
Reset retains the selected case. Play at the end restarts the six-stage sequence.
Tabs support arrow keys, Home, and End. Dialogs support Escape and restore focus.

## GitHub Pages

The included workflow runs unit tests, builds, uploads `dist`, and deploys with
standard Pages actions. In the repository, select **Settings → Pages → Build and
deployment → Source → GitHub Actions** before running the deployment workflow.
Push to `main` or run the workflow manually. No private credentials are needed.
The workflow requires the repository's Pages feature to be enabled.

Vite uses `base: "./"`; assets resolve beneath a repository subpath such as
`https://<owner>.github.io/AMEX/`. There is no router, so refreshing that path loads
the same application. Source publication does not by itself establish a live site.

## Structure and assumptions

`src/data/fixtures.ts` holds typed discriminated fixtures. Pure evaluators and the
playback reducer are in `src/logic/`; components share a three-panel frame.
Tailwind CSS 4 is integrated through Vite, with centralized CSS tokens and
component styling in `src/styles.css`. Vitest exercises business logic and state;
Playwright exercises navigation, evidence, timers, focus, and responsive layout.

All tolerances are illustrative. Evaluation is fixed at **2026-02-10**.
Purchase-order/invoice/receipt review is an **author-selected placeholder** because
the supplied third concept was truncated at "Pur". No account need or existing
tool gap is established. See:

- [Implementation boundaries and overlap](docs/implementation-notes.md)
- [Brand research and contrast](docs/brand-research.md)
- [Research reference status](docs/research-references.md)
- [Two-minute presenter path](docs/demo-script.md)
