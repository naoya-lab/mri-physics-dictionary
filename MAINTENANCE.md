# Maintenance guide

- `index.html`: HTML shell; preserve script order (figures, lesson, app, simulator).
- `assets/style.css`: layout and styles.
- `js/app.js`: search, navigation, storage, roadmap and math rendering.
- `js/lesson.js`: lesson UI.
- `js/figures.js`: diagram rendering.
- `js/simulator.js`: simulator models and step player.
- `dictionary.json`: canonical lesson array. Daily content updates should normally edit only this file.

Preserve existing IDs, localStorage keys and lesson fields. Validate JSON, unique IDs, references, symbols and units, and simulator indices (0–9). Do not publish private answers, scores or patient information. Check formulas and references before committing. Re-fetch changed files and test the public page when possible. Scripts are classic scripts with shared globals; do not reorder or convert to modules without checking dependencies.
