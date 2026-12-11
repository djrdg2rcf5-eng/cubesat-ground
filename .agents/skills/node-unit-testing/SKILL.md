---
name: node-unit-testing
description: >-
  Use this skill when creating, updating, or running unit tests with Node.js built-in
  test runner (node --test and node:assert/strict) for pure domain logic in src/.
---

# Tests unitaires avec `node --test`

Ce projet utilise le runner natif de Node.js (`>= 22`, sans framework externe type Jest/Vitest) pour tester rapidement la logique métier pure dans `tests/unit/*.test.js`.

## Conventions

1. **Imports ESM** :
   ```js
   import test from "node:test";
   import assert from "node:assert/strict";
   import { parseTelemetryFrame, evaluatePassWindow } from "../../src/telemetry.js";
   ```
2. **Nommage et emplacement** :
   - Placer les fichiers dans `tests/unit/` avec le suffixe `*.test.js` (motif exécuté par `npm run test:unit` : `node --test tests/unit/*.test.js`).
   - Rédiger les intitulés de test en français, décrivant le comportement attendu.
3. **Couverture des cas métier (`src/telemetry.js`)** :
   - Trames `v1` et `v2` nominales.
   - Seuils d'alerte exacts : `BAT < 20` (ex. `19` alerte, `20` OK) et `TEMP > 45` (ex. `46` alerte, `45` OK).
   - Trames vides, sans séparateur `|`, champs mal formés sans `:`, identifiant satellite manquant, trames tronquées.
   - `evaluatePassWindow(elevationDeg, minElevationDeg)` : cas limites (`elevationDeg === minElevationDeg`), valeurs négatives ou invalides (`NaN`, non-nombre → exception).
4. **Indépendance au DOM** :
   - Ne jamais importer `document` ou un navigateur dans `tests/unit/`. Si une règle métier émerge dans `src/app.js`, l'extraire en fonction pure dans `src/telemetry.js` (ou un nouveau module pur dans `src/`).

## Commandes et validation

- Lancer toute la suite unitaire :
  ```bash
  npm run test:unit
  ```
- Lancer un fichier ciblé :
  ```bash
  node --test tests/unit/telemetry.test.js
  ```
- Vérifier que tous les tests passent avec le code de sortie `0`.
