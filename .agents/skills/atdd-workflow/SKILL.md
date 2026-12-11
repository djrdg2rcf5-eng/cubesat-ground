---
name: atdd-workflow
description: >-
  Use this skill whenever the user asks to implement a new feature, modify telemetry
  parsing or UI behavior, or fix a bug in the CubeSat Ground Station project using
  Acceptance Test-Driven Development (ATDD) with Playwright and node --test.
---

# Workflow ATDD — Station Sol CubeSat 3U

Ce workflow applique la double boucle **ATDD** adaptée aux outils du dépôt (`@playwright/test` + `node --test` + `src/` statique).

## Étapes

### 1. Définir les critères d'acceptation
Avant toute modification de code dans `src/` :
- Traduire le besoin en 1 ou plusieurs scénarios **Étant donné / Quand / Alors** (Given / When / Then).
- Identifier ce qui est observable par l'opérateur dans l'interface (`src/index.html`, `#pass-status`, `#feedback`, `#telemetry-rows`) et ce qui relève de la logique pure (`src/telemetry.js`).

### 2. Boucle externe : Test d'acceptation Playwright (Rouge)
1. Ajouter ou compléter un test dans `tests/e2e/station.spec.js` (ou un nouveau `tests/e2e/<feature>.spec.js`) traduisant directement le scénario Given/When/Then.
2. Exécuter le test ciblé pour confirmer l'échec attendu (**Red**) :
   ```bash
   npx playwright test tests/e2e/<fichier>.spec.js
   ```
3. Vérifier que l'échec provient bien de la fonctionnalité absente (et non d'une erreur de syntaxe ou de navigateur manquant).

### 3. Boucle interne : Tests unitaires `node --test` (Rouge → Vert)
Si le besoin implique du parsing de trame, de la validation, des seuils d'alerte ou des calculs de passage :
1. Écrire les cas de test unitaires dans `tests/unit/telemetry.test.js` (ou `tests/unit/<module>.test.js`) avec `node:test` et `node:assert/strict`.
2. Exécuter `npm run test:unit` pour observer l'échec (**Red**).
3. Implémenter la logique pure minimale dans `src/telemetry.js` (ou un module ES importé par `src/app.js`).
4. Ré-exécuter `npm run test:unit` jusqu'au passage au vert (**Green**).

### 4. Câblage UI et validation d'acceptation (Vert)
1. Mettre à jour `src/index.html`, `src/app.js` et `src/styles.css` si nécessaire, en conservant des sélecteurs accessibles et une architecture 100 % statique dans `src/`.
2. Exécuter la suite complète :
   ```bash
   npm test
   ```
3. Confirmer que **tous** les tests unitaires (`npm run test:unit`) et E2E (`npm run test:e2e`) passent sans test ignoré ni assertion assouplie.

### 5. Refactorisation et vérification finale
1. Refactoriser la duplication éventuelle dans `src/` et `tests/` sans altérer le comportement.
2. Relancer `npm test` après la dernière édition et vérifier `git status` / `git diff`.
