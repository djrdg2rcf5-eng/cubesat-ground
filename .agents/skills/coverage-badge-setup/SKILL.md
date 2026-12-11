---
name: coverage-badge-setup
description: >-
  Use this skill when the user asks to measure test coverage in GitHub Actions
  and publish a self-hosted SVG coverage badge in README.md without third-party
  services (Codecov, Coveralls, shields.io) and without committing badges to main.
---

# Ajout d'un badge de couverture autonome sur GitHub

Procédure réutilisable pour mesurer la couverture en CI, générer un badge SVG local et le publier sur la branche dédiée `gh-pages` (selon le patron sans service tiers et sans commits parasites sur `main`).

## Principes directeurs

- **Zéro service tiers** : aucun appel HTTP externe vers `shields.io`, Codecov ou Coveralls ; le SVG est généré localement pendant le workflow.
- **Historique `main` propre** : ne jamais commiter le badge sur `main` ; publier le badge et le rapport HTML sur la branche dédiée `gh-pages`.
- **Lien compatible dépôts privés et publics** : référencer le badge dans `README.md` via son URL brute GitHub avec `?raw=true`.

## Étapes d'implémentation

### 1. Produire un rapport de couverture exploitable en local et en CI
Configurer la commande de test pour générer un rapport standard (`lcov.info`, XML/CSV JaCoCo, etc.) dans un dossier ignoré par Git (vérifier `.gitignore`, ex. `coverage/`).
- **Node.js ESM (`>= 22`, sans dépendance externe)** :
  ```bash
  node --test --experimental-test-coverage --test-coverage-include="src/**" \
    --test-reporter=spec --test-reporter-destination=stdout \
    --test-reporter=lcov --test-reporter-destination=coverage/lcov.info \
    tests/unit/*.test.js
  ```
- Exposer cette commande via un script dédié (ex. `npm run test:coverage`) afin de garder la même exécution en local et en CI.

### 2. Générer localement le badge SVG et le rapport HTML
Utiliser un générateur local autonome (zéro requête réseau externe) produisant :
- `<out>/badges/coverage.svg` (couleurs par paliers, ex. `>=90` `#4c1`, `>=80` `#97ca00`, `>=70` `#a4a61d`, `>=60` `#dfb317`, `>=50` `#fe7d37`, `<50` `#e05d44`) ;
- `<out>/index.html` (rapport HTML statique lisible sur GitHub Pages) ;
- un résumé Markdown optionnel vers `$GITHUB_STEP_SUMMARY`.

> Dans ce dépôt, [scripts/coverage-badge.mjs](../../../scripts/coverage-badge.mjs) sert d'implémentation de référence pour le format LCOV (avec ses tests dans `tests/unit/`).

### 3. Configurer le workflow GitHub Actions (`.github/workflows/*.yml`)
Séparer la vérification (permissions minimales) de la publication sur `gh-pages` :

1. **Job de test (`permissions: contents: read`)** :
   - Exécuter `npm run test:coverage` (ou équivalent).
   - Publier le dossier `<out>` en artefact (`actions/upload-artifact`).
2. **Job de publication (`needs: <test-job>`, `permissions: contents: write`)** :
   - Télécharger l'artefact (`actions/download-artifact`) dans `<out>`.
   - Publier sur `gh-pages` uniquement sur la branche principale (hors PR) :
     ```yaml
     - name: Publier le badge et le rapport de couverture sur gh-pages
       if: github.event_name != 'pull_request' && github.ref == 'refs/heads/main'
       uses: JamesIves/github-pages-deploy-action@v4
       with:
         token: ${{ secrets.GITHUB_TOKEN }}
         branch: gh-pages
         folder: coverage/report
     ```
   - **Si GitHub Pages déploie déjà un site via `actions/deploy-pages`** : assembler un dossier temporaire `_site/` contenant le site statique à la racine et le rapport HTML dans `_site/coverage/`, puis déployer `_site/` avec `actions/upload-pages-artifact` + `actions/deploy-pages`.

### 4. Ajouter le badge dans `README.md`
Remplacer `<OWNER>` et `<REPO>` par les coordonnées du dépôt :

```markdown
[![Couverture des tests](https://github.com/<OWNER>/<REPO>/raw/gh-pages/badges/coverage.svg?raw=true)](https://<OWNER>.github.io/<REPO>/coverage/)
```

- `?raw=true` empêche l'expiration des liens temporaires signés sur les dépôts privés.
- Si GitHub Pages est configuré sur la branche `gh-pages` (sans sous-dossier `/coverage/`), utiliser `https://<OWNER>.github.io/<REPO>/` comme cible du lien.

## Validation

1. Exécuter la commande de couverture en local (`npm run test:coverage`) et vérifier la création de `badges/coverage.svg` et `index.html`.
2. Vérifier que le SVG généré ne contient aucune URL tierce (`shields.io`, etc.) et que les tests unitaires du générateur passent.
3. Vérifier dans `git status` qu'aucun fichier généré (`coverage/`, `_site/`) n'est suivi par Git.
4. Informer l'utilisateur que le badge dans `README.md` apparaîtra après le premier `push` sur `main` déclenchant la création/mise à jour de `gh-pages`.
