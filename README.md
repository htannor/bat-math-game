# מי תופס את העטלף לפני שהוא עף למעלה? (Bat Catcher Math Game)

An age-adaptive Hebrew arcade math game created by **Hillel Tannor** and **Philip Tannor**.

## Play Online

Once GitHub Pages finishes deploying, play directly in the browser (mobile & desktop):

- **Live Game:** https://htannor.github.io/bat-math-game/

## Project Structure

- `index.html`, `css/`, `js/`, `assets/` — Mobile-first web game (arcade UI, WebAudio sound effects & rising pitch, Hebrew math tips loading screen, shop with characters, backgrounds, power-ups, and demo monetization).
- `build.py` — Bundles the web game into a single self-contained HTML file (`python3 build.py dist.html`).
- `android/` — Native Android starter project built with **Kotlin** and **Jetpack Compose** (`./gradlew assembleDebug` or `gradle assembleDebug`).

## License

**Proprietary — All Rights Reserved.**  
Copyright © 2026 Hillel Tannor and Philip Tannor.  
This repository is **not** open-source. Copying, modification, redistribution, or commercial use without explicit written permission from the copyright holders is strictly prohibited. See [`LICENSE`](./LICENSE) for full terms.
