# webcam-overlay-drawing
webcam reference overlay for tracing and drawing on paper—adjust image opacity, size, rotation, position, and camera zoom in real time. You need to adjust YOUR camera so its pointing at your paper verticlaly.
# Trace — Webcam Drawing Studio

A lightweight Windows **camera lucida** / reference overlay app built for tracing and drawing on physical paper. Point your webcam at your sketchbook, load a reference image, and trace directly while watching your hand and the semi-transparent overlay on screen.

## Features
- **Live Webcam Feed:** Start/stop your camera in one click with horizontal and vertical flip controls (great for overhead or angled setups).
- **Camera Zoom (100%–300%):** Zoom into your workspace while keeping the reference image scaled in sync with your view.
- **Draggable Reference Overlay:** Load JPG, PNG, WebP, or GIF images and drag them anywhere on the canvas.
- **Precision Image Controls:**
  - **Opacity:** 10% – 100% transparency so you can clearly see your pencil lines underneath.
  - **Size:** 10% – 150% scaling.
  - **Rotation:** -180° to 180° angle adjustment.
- **Standalone Windows App:** Runs directly as a desktop executable—no browser setup or local server required.

## Download & Run (Windows)
1. Go to the **Releases** page on the right side of this repository and download `WebcamOverlay.exe` (or the latest `.exe` build).
2. Double-click the `.exe` file to launch the app.
   - *Note:* If Windows SmartScreen shows a "Windows protected your PC" warning because the app is unsigned, click **More info** → **Run anyway**.
3. Click **Start camera** and allow camera access if prompted by Windows.
4. Click **Add image** to pick your reference drawing or photo, then drag it into place and adjust **Opacity**, **Size**, **Rotation**, and **Camera zoom** until it lines up with your paper.

## Source Code
Built with HTML, CSS, and JavaScript (`index.html`, `styles.css`, `app.js`) packaged as a Windows desktop executable.
