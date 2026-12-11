# Consignes pour `src/` (Code applicatif statique)

Ce dossier est publié directement sur GitHub Pages par le workflow `.github/workflows/ci-cd.yml` (`path: "src"`).

## Règles de conception

- **Autonomie statique** : Tous les imports ES Modules dans `src/` doivent être des chemins relatifs internes à `src/` (ex. `./telemetry.js`). Aucun import vers `node_modules` ou vers l'extérieur de `src/`.
- **Logique pure (`src/telemetry.js`)** :
  - Gère le décodage des trames `v1` (`SAT1|BAT:85|TEMP:21|MODE:NOMINAL`) et `v2` (`V2|SAT1|BAT:64|TEMP:28|SOLAR:1|MODE:PAYLOAD`).
  - Les alertes (`alert: true`) suivent les règles métier (`BAT < 20`, `TEMP > 45`, etc.).
  - Retourner des objets structurés `{ valid: false, error: "..." }` plutôt que de laisser le DOM gérer des exceptions non contrôlées sur les trames utilisateur.
- **Couche UI (`src/app.js`, `src/index.html`, `src/styles.css`)** :
  - `initApp(doc = document)` doit rester injectable pour faciliter la testabilité.
  - Préserver les attributs accessibles (`role="status"`, `<label for=...>`, balises sémantiques) et la stabilité des identifiants existants (`#elevation-input`, `#pass-status`, `#telemetry-form`, `#telemetry-input`, `#feedback`, `#telemetry-rows`) utilisés par les tests Playwright.
  - Éviter les régressions visuelles ou d'affichage (`N/A`, statuts `ALERTE` / `OK`, classes `.feedback.ok`, `.feedback.alert`, `.feedback.error`).
