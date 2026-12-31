# Christal Selvin · DevOps portfolio

[Visit the site](https://christalselvin.github.io/) · [Explore project workflows](https://christalselvin.github.io/#workflow) · [GitHub profile](https://github.com/christalselvin)

Eight interactive walkthroughs show how each project works. These are illustrative sequences. The GitHub checks links open the corresponding workflow history, including the separate WebSocket pull request branch.

## Local preview

Run `python3 -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080. The site uses static HTML, CSS, SVG and JavaScript with no tracking scripts.

## Verification

Install Playwright for Python and Google Chrome, then run `python3 verify.py`. Alternatively, set BROWSER_BIN to a local Chromium executable. The tests cover five viewport widths, all project selections, stage navigation, playback, pause and reduced motion. The [workflow](https://github.com/christalselvin/christalselvin.github.io/actions/workflows/checks.yml) saves previews for 14 days.
