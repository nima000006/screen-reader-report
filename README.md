# Screen Reader Report

A small client-side utility that turns manual screen-reader notes into a GitHub-ready Markdown report. Track each check as **Pass**, **Fail**, or **Not run**, and keep automated evidence separate.

## Run locally

Requires Node.js 22.18+ and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

Open the URL Vite prints. Load the synthetic sample or enter your own test environment and steps. Copy the Markdown or download it as a file, then review it before posting. The clipboard requires a secure context; when clipboard access fails, the preview is selected for manual copy. Each report records one browser and screen-reader combination; export a separate report for another combination.

All text stays in page memory. There is no backend, account, analytics, persistence, or preview-link fetching. Save the Markdown before reloading. The sample is demonstration data, not evidence that these tests ran on a real product.

## Verify the flow

1. Load the sample; confirm the report shows one pass, one failure, and one unrun check.
2. Add a check. Focus should move to the new Step input. Remove it and confirm focus returns to a remaining Step input.
3. Edit a step, change its outcome, and check that Preview updates.
4. Copy or download the Markdown. The manual results and automated evidence should appear in separate sections.
5. The Node tests cover the Markdown builder, not screen-reader announcements. Test the UI with your chosen screen reader separately.
