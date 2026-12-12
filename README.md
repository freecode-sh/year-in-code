# Cadence

Paste commit dates, pick a palette and download a 1200 × 1500 PNG of your coding year.

Cadence draws a personalized poster with the browser’s Canvas API. Each month shapes a ridge in the artwork. The totals count commits, distinct author dates and the busiest month. Pasted dates stay in the tab.

Open `index.html` in a modern browser or serve the folder as a static site. No build, dependencies or API keys are required.

## First edits

1. Replace the name and choose a palette. The initial dates are synthetic. To use your own, run `git log --format=%as` in a repository and replace the entire sample with the output.
2. For just your commits, use `git log --author="you@example.com" --format=%as` with your Git email. The default command includes every author reachable from the current branch.
3. Select a year and download the PNG. Each valid YYYY-MM-DD entry counts as one commit. Ties for busiest month go to the earliest month. Reloading restores the sample.
4. Change color buttons in `index.html` and the initial paper color in `app.js`. Adjust the line spacing or wave shape in `draw()` for a different print.

## How do I get dates without sharing my source code?

Run git log --format=%as in your repository. Paste the output into Commit dates. It contains author dates without commit messages or code.
