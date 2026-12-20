<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/logo-light.svg">
    <img alt="FLEXIT: Interactive CSS Flexbox Playground" src="assets/logo-dark.svg" width="100%">
  </picture>
</p>

<p align="center">
  An interactive, zero-dependency CSS Flexbox playground for visualizing container and item layout rules in real time.
</p>

## Overview

FLEXIT helps developers and learners experiment with CSS Flexbox visually without setup overhead. Inspect parent container alignment, tweak individual item sizing and order, toggle live axis guides, copy clean non-default CSS, and share exact configurations via URL.

## Features

- **Live Parent & Child Inspector:** Adjust `display`, `flex-direction`, `flex-wrap`, `justify-content`, `align-items`, and `align-content`, alongside per-item `align-self`, `order`, `flex-grow`, `flex-shrink`, and `flex-basis` (`auto`, `px`, `%`, `rem`, or `0`).
- **Direction-Aware Axis Guides:** Optional `Show Axes` overlay that tracks Main and Cross axis directions dynamically as `flex-direction` changes.
- **Layout Presets:** One-click starter layouts for Perfect Center, Navbar, Sidebar, and Wrapping Cards.
- **Per-Item Content Controls:** Edit any item's label directly or toggle `Short`, `Medium`, and `Long` presets to inspect wrapping, shrinking, and baseline alignment.
- **Inline Property Info:** Accessible popovers on every control with concise descriptions and CSS defaults.
- **Clean CSS Export:** Native `<dialog>` code modal displaying only non-default CSS rules with syntax highlighting and one-click copy.
- **Shareable URLs:** Encodes non-default playground configurations into query parameters with safe validation on load.
- **Cohesive Light & Dark Modes:** Unified Warm Charcoal and Terracotta palette with system-preference detection and `localStorage` persistence.
- **Accessible & Responsive:** Keyboard-navigable controls, FLIP layout animations respecting `prefers-reduced-motion`, and tailored layouts for desktop, tablet, and mobile screens.

## Tech Stack

- **HTML5:** Semantic landmarks, native `<dialog>`, and external SVG sprite icons.
- **CSS3:** Custom properties, CSS Grid/Flexbox layouts, and zero external CSS frameworks.
- **JavaScript (ES Modules):** Modular vanilla JS with zero runtime dependencies or build step.

## Project Structure

```text
flexit/
├── index.html
├── README.md
├── assets/
│   ├── chevron.svg
│   ├── favicon.svg
│   ├── icons.svg
│   ├── logo-dark.svg
│   ├── logo-light.svg
│   └── og-preview.png
├── css/
│   └── styles.css
└── js/
    ├── codegen.js
    ├── data.js
    ├── main.js
    ├── renderer.js
    └── state.js
```

## Getting Started

Because FLEXIT uses native ES modules and an external SVG sprite (`assets/icons.svg`), serve the root directory with any local HTTP server:

```bash
# Clone the repository
git clone [https://github.com/](https://github.com/)<your-username>/flexit.git
cd flexit

# Serve locally with Python
python3 -m http.server 8000

# Or serve locally with Node.js
npx serve .
```

Open `http://localhost:8000` in your browser.

## Author

Crafted by **Himanshu Tegyalwar**.