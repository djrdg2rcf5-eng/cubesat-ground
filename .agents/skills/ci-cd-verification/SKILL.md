---
name: ci-cd-verification
description: >-
  Use this skill before committing or pushing changes to main, or when modifying
  .github/workflows/ci-cd.yml, package.json, playwright.config.js, or static
  assets in src/ deployed to GitHub Pages.
---

# Vérification pré-CI/CD et déploiement GitHub Pages

Le workflow `.github/workflows/ci-cd.yml` valide les PR et push sur `main` via `test-and-verify` puis déploie `src/` via `deploy-pages`.

## Checklist de parité avec la CI

1. **Dépendances synchronisées** :
   - La CI exécute `npm ci` sous Node `24`. Si `package.json` change, mettre à jour `package-lock.json` (`npm install --package-lock-only` ou `npm install`).
2. **Tests unitaires** :
   ```bash
   npm run test:unit
   ```
3. **Tests E2E Playwright** :
   ```bash
   npm run test:e2e
   ```
   (Vérifie implicitement que `http-server src -p 4173 -c-1` démarre et sert `src/` sans erreur 404 ni erreur console bloquante.)
4. **Compatibilité déploiement statique GitHub Pages (`deploy-pages`)** :
   - Le job `deploy-pages` empaquette uniquement le dossier `src/` (`path: "src"`).
   - Vérifier que `src/index.html`, `src/app.js`, `src/telemetry.js` et `src/styles.css` n'utilisent que des chemins relatifs (`./...`) internes à `src/`.
   - Vérifier qu'aucun fichier généré (`playwright-report/`, `test-results/`, `node_modules/`) n'est suivi par Git (`git status`).

## Validation finale
Exécuter `npm test` puis `git status` : la suite complète doit passer et seuls les fichiers attendus doivent apparaître dans le diff.
