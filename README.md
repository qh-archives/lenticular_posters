# In Passing — 2026

A lenticular poster built with React, Motion and Canvas. Lean left for 2026 and right for In Passing. The paper folds reveal both prints as you move through the center.

## Run locally

The built site and its camera model are included. From the repository root, run

```sh
python3 -m http.server 8056 --bind 127.0.0.1 --directory dist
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

## Development

Run `npm ci` and then `npm run build` to rebuild the JavaScript bundle. Keep the other files in `dist` in place. They include the HTML, lettering, MediaPipe runtime and Face Landmarker model. Camera access requires localhost or HTTPS.
