# Local notes (this repo)
- Skills from two MIT packages: claude-animation (buildwithhanif) and animation-skills (artemnovitckii). Licenses kept in skills/claude-animation/LICENSE and kit/LICENSE.
- In Claude cloud sessions: add `onnxruntime-node-install-cuda=skip` to ~/.npmrc, or HyperFrames (used by the quick skills) fails to install.
- GSAP is taken from the npm package `gsap@3.12.5` (cdnjs is blocked in cloud sessions): `npm pack gsap@3.12.5` → dist/gsap.min.js → kit/vendor/.
- /stick-figure and /zach-d-films render with Playwright: set `CHROME=/opt/pw-browsers/chromium` in cloud sessions instead of downloading another browser.
