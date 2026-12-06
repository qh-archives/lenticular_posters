# In Passing — 2026

A lenticular poster built with React, Motion and Canvas. Lean left for 2026 and right for In Passing. The paper folds reveal both prints as you move through the center.

## Run locally

Use Node.js 22.12 or newer. From the repository root, run

```sh
npm ci
npm run dev -- --port 8056
```

Open [the poster](http://127.0.0.1:8056/) and face the camera briefly to calibrate. The site requests camera access on load. MediaPipe processes frames on your device. You can also decline and drag the poster horizontally.

## Controls

| Input | Action |
| --- | --- |
| Drag or left and right arrows | Change the viewing angle |
| C or double-click | Toggle camera tracking |
| R | Recenter tracking |
| Space | Toggle automatic playback |
| P or L | Select Paper or Lens mode |
| F | Toggle fullscreen |
| Escape | Stop the camera |

## Production build

Run `npm run build` to generate `dist` and `npm run preview` to check it locally. Vite bundles the React app and MediaPipe module, then copies the poster lettering, model and WebAssembly files from `public`.

On Vercel, import the root of this repository. The included `vercel.json` selects Vite, builds with `npm run build` and serves `dist`. Camera access requires localhost or HTTPS.
