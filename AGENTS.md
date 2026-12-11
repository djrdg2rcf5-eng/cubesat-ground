# Consignes du projet — Station Sol CubeSat 3U (MVP)

Application web statique (Vanilla JS, ES Modules) simulant la réception, le décodage et l'archivage de télémétrie d'une station sol CubeSat 3U.
Le développement suit strictement la démarche **ATDD (Acceptance Test-Driven Development)**.

## Stack technique et outils

- **Langage & Runtime** : JavaScript (ES Modules, `"type": "module"`), HTML5, CSS3, Node.js `>= 22` (CI sur Node `24`).
- **Serveur local** : `http-server` (`npm start` → `http://127.0.0.1:4173`).
- **Tests d'acceptation / E2E** : Playwright (`@playwright/test`, config dans `playwright.config.js`, dossiers `tests/e2e/`).
- **Tests unitaires** : Runner natif Node.js (`node --test` avec `node:assert/strict`, dossiers `tests/unit/`).
- **CI/CD** : GitHub Actions (`.github/workflows/ci-cd.yml`) exécutant `npm run test:unit` puis `npm run test:e2e`, avant déploiement statique de `src/` sur GitHub Pages.

## Commandes de référence

| Action | Commande |
| :--- | :--- |
| Installer les dépendances (fidèle à la CI) | `npm ci` |
| Démarrer le serveur local (`src/`) | `npm start` |
| Lancer les tests unitaires | `npm run test:unit` |
| Lancer les tests d'acceptation (E2E) | `npm run test:e2e` |
| Lancer toute la suite de tests | `npm test` |

## Flux de travail obligatoire : ATDD

Pour toute nouvelle fonctionnalité, évolution de contrat de trame ou correction de bug :

1. **Critères d'acceptation** : Formuler le comportement attendu au format *Étant donné / Quand / Alors* (Given / When / Then).
2. **Boucle externe — Test d'acceptation (Rouge)** : Écrire d'abord le test Playwright dans `tests/e2e/` et exécuter `npm run test:e2e` pour vérifier qu'il échoue pour la bonne raison.
3. **Boucle interne — Tests unitaires & Domaine (Rouge → Vert)** : Pour la logique métier/décodage pure, écrire les tests unitaires dans `tests/unit/` (`node --test`), implémenter le minimum nécessaire dans `src/`, et vérifier `npm run test:unit`.
4. **Intégration UI & Validation (Vert)** : Raccorder l'interface dans `src/` (`app.js`, `index.html`, `styles.css`), puis exécuter `npm test` jusqu'à ce que l'ensemble (unitaire + E2E) passe.
5. **Refactorisation** : Nettoyer le code et les tests tout en maintenant `npm test` au vert.

## Contraintes d'architecture et qualité

- **Zéro étape de build** : `src/` est déployé tel quel sur GitHub Pages. Ne jamais introduire de dépendances runtime externes ou de bundler nécessitant une compilation non prévue par la CI.
- **Séparation domaine / DOM** : Toute logique de parsing, validation, seuils d'alerte et calcul de passage reste dans des fonctions pures exportées (ex. `src/telemetry.js`), sans dépendance au DOM, afin d'être testable directement par `node --test`.
- **Langue du projet** : Conserver le français pour l'interface utilisateur, les messages d'erreur/statut et les libellés de tests (en cohérence avec `src/` et `tests/`).
- **Vérification avant clôture** : Ne jamais considérer une modification terminée sans avoir exécuté `npm test` après la dernière édition (ou signaler explicitement tout blocage d'environnement).
