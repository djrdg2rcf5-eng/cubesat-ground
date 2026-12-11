---
name: playwright-acceptance-testing
description: >-
  Use this skill when writing, running, or debugging Playwright acceptance and E2E
  tests in tests/e2e/ against the local http-server configured in playwright.config.js.
---

# Tests d'acceptation avec Playwright

Ce guide régit l'écriture, l'exécution et le diagnostic des tests d'acceptation situés dans `tests/e2e/`.

## Configuration active (`playwright.config.js`)
- `testDir`: `./tests/e2e`
- `baseURL`: `http://127.0.0.1:4173`
- `headless`: `true`
- `webServer`: démarre automatiquement `npx http-server src -p 4173 -c-1` (`reuseExistingServer: !process.env.CI`).

## Bonnes pratiques d'écriture (ATDD)

1. **Partir du comportement utilisateur** :
   - Utiliser `await page.goto("/")` (grâce à `baseURL`).
   - Privilégier les localisateurs sémantiques (`page.getByRole`, `page.getByLabel`, `page.getByText`) et les IDs stables définis dans `src/index.html` :
     - `#elevation-input`, `#pass-status`
     - `#telemetry-form`, `#telemetry-input`, `#feedback`
     - `#telemetry-rows`
2. **Isolation des tests** :
   - Chaque test `test(...)` doit être indépendant ; `page.goto("/")` réinitialise l'état en mémoire (`history` dans `src/app.js`).
3. **Assertions web-first** :
   - Toujours utiliser `await expect(locator)...` (`toBeVisible()`, `toContainText()`, `toHaveCount()`, `toHaveAttribute()`) plutôt que des attentes fixes (`waitForTimeout`).

## Commandes d'exécution et diagnostic

- Lancer tous les tests E2E :
  ```bash
  npm run test:e2e
  ```
- Lancer un fichier ou un scénario précis :
  ```bash
  npx playwright test tests/e2e/station.spec.js -g "nom du test"
  ```
- Installer Chromium si absent sur le poste (identique à la CI) :
  ```bash
  npx playwright install --with-deps --only-shell chromium
  ```
- En cas d'échec, consulter le rapport ou les traces générées dans `playwright-report/` / `test-results/` (ne pas commiter ces dossiers générés).

## Validation
Le test est valide lorsque `npm run test:e2e` retourne le code de sortie `0` sans tests ignorés (`skipped`).
