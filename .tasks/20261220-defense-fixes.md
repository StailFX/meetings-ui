# UI browser verification
Extends the approved UI slice in the workspace defense spec. JSDOM cannot measure painted progress, brand visibility or media-dependent animation.
1. Test tooling in package.json and package-lock.json plus this spec. Use cached playwright-core with installed Chrome.
2. tests/display.browser.ts and tests/display.fixture.tsx depend on step 1. Render synthetic light and dark marks, a spinner and progress values in memory. Assert both marks have visible detail, progress fills the expected fraction and reduced motion stops the spinner.
Run npm run test:browser, npm run typecheck, npm test, npm run test:coverage, npm run build and git diff --check origin/develop.
