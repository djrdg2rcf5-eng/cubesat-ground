# Consignes pour `tests/` (ATDD : Acceptation Playwright & Unitaires Node)

## Organisation et rôle des deux niveaux de tests

1. **Tests d'acceptation (`tests/e2e/*.spec.js`) — Playwright** :
   - Valident les scénarios utilisateur complets dans un navigateur Chromium headless contre `http://127.0.0.1:4173` (démarré automatiquement via `playwright.config.js`).
   - Doivent être écrits **en premier** (étape Rouge de l'ATDD) à partir des critères d'acceptation *Étant donné / Quand / Alors*.
   - Utiliser en priorité les localisateurs orientés utilisateur (`getByRole`, `getByLabel`, `getByText`) ou les IDs stables du DOM. Ne pas tester les détails internes d'implémentation.
   - Ne jamais dépendre d'un serveur démarré manuellement : s'appuyer sur `baseURL` (`"/"`) et `webServer` de `playwright.config.js`.

2. **Tests unitaires (`tests/unit/*.test.js`) — `node --test`** :
   - Utilisent exclusivement `node:test` et `node:assert/strict`.
   - Testent les fonctions pures exportées depuis `src/telemetry.js` (et futurs modules métier purs), sans dépendance au DOM ni au navigateur.
   - Couvrent les cas nominaux, les cas limites (valeurs seuils `BAT:20`, `BAT:19`, `TEMP:45`, `TEMP:46`, élévation égale au seuil), et les trames invalides/tronquées.
   - Nommer les fichiers `*.test.js` pour qu'ils soient découverts par `npm run test:unit` (`node --test tests/unit/*.test.js`).
