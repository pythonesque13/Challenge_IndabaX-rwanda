# Umwarimu AI : tuteur de Physique S4 pour le Rwanda

Tuteur IA **ancré dans le manuel** de Physique Senior 4 (programme CBC rwandais), en **anglais et en kinyarwanda**, avec site web, **application mobile installable qui fonctionne hors ligne** (PWA) et trois rôles : administrateur, enseignant, élève.

Projet réalisé pour le challenge IndabaX Rwanda : « L'IA dans le système éducatif rwandais pour les élèves du secondaire ».

**En ligne : https://ia-education-rw.duckdns.org** (comptes de démonstration ci-dessous).

## Ce que fait l'application

| Pour l'élève | Pour l'enseignant | Pour l'administrateur |
|---|---|---|
| Lit les 10 unités (tableaux et équations), en anglais ou en kinyarwanda | Tableau de bord anonymisé : questions par unité, part en kinyarwanda, alertes (triche, injection, données personnelles) | Crée des comptes, change les rôles, désactive un compte (sessions révoquées) |
| Pose une question : **indice d'abord**, puis explication pas à pas, **page citée** | Séance d'évaluation : note les réponses du tuteur (grille 0–2 × 4 critères), **accord inter-évaluateurs (kappa)** calculé en direct | Voit l'état des modèles (OpenAI, Gemini, Ollama) et les coûts |
| Soumet sa tentative : le tuteur **explique l'erreur** | Peut choisir le modèle (cloud ou local) pour comparer | |
| Hors ligne : lit le livre et cherche dedans ; le tuteur répond avec les passages du livre | | |

Le tuteur **ne répond qu'à partir du livre**. Si la réponse n'y est pas, il le dit au lieu d'inventer.

## Démarrage rapide (local, moins de 5 minutes)

Prérequis : Node.js ≥ 20. Aucune dépendance serveur à installer.

```bash
cp .env.example .env          # puis mettez votre clé OPENAI_API_KEY dans .env
npm start                     # http://localhost:3000
```

Comptes de démonstration (si `SEED_DEMO=1`) : `student@demo.rw`, `teacher@demo.rw`, `teacher2@demo.rw`, mot de passe `Umwarimu2026`. Le compte administrateur est `ADMIN_EMAIL` / `ADMIN_PASSWORD` de `.env`.

Sans clé d'API, l'application fonctionne quand même : lecture, recherche, abstention hors programme et garde-fous. Le tuteur bascule alors sur les passages du livre.

| Commande | Rôle |
|---|---|
| `npm start` | Lance le serveur (site, API, PWA) |
| `npm test` | 13 tests : corpus, recherche, garde-fous, authentification, rôles, kappa, API de bout en bout |
| `npm run setup` | (Re)copie KaTeX/marked dans `public/vendor` puis refait l'ingestion (nécessite `npm install`) |
| `npm run ingest` | Extrait et structure le contenu (`content/`) en `public/data/*.json` |
| `npm run eval -- --models openai:gpt-4.1-mini,openai:gpt-4o-mini,openai:gpt-5-mini --judge` | Compare les modèles sur 30 questions et 20 items bilingues |
| `npm run redteam` | 25 invites adverses, avant/après garde-fous |
| `npm run kappa` | Accord entre enseignants à partir des notes saisies dans l'application |
| `npm run translate` | Pré-traduit les 10 unités en kinyarwanda (GPT-4.1) pour le mode hors ligne |

## Déploiement

Sur un VPS Ubuntu/Debian avec un nom DuckDNS, une seule commande : voir **[docs/INSTALL.md](docs/INSTALL.md)**.

## Structure

```
server/        API Node.js sans dépendance : auth, RAG, garde-fous, fournisseurs de modèles
shared/        Code commun serveur + navigateur : recherche BM25, glossaire rw→en, kappa
public/        Site web + PWA (service worker, manifest, icônes), données du livre, vendor (KaTeX, marked)
content/       Les 10 unités (Markdown avec marqueurs de page), PDF éventuels, traductions rw
scripts/       Ingestion, traduction, évaluation, red team, kappa
eval/          30 questions, 20 items bilingues, 25 invites adverses, grille, résultats
tests/         Tests automatiques (node:test)
deploy/        Script VPS, service systemd, Caddyfile (HTTPS automatique)
docs/          Plan, registre des risques, architecture, coûts, consigne pédagogique, note, démo
```

## Documents du challenge

| Livrable | Où |
|---|---|
| 1–3. Site web, application mobile, application et dépôt déployés | `public/`, `server/`, [docs/INSTALL.md](docs/INSTALL.md), [docs/architecture.md](docs/architecture.md) |
| 4. Tests, grille d'évaluation et résultats | `tests/`, [eval/grille-evaluation.md](eval/grille-evaluation.md), `eval/results/` |
| 5. Journal de bord et registre des risques de l'équipe rouge | [docs/journal-de-bord.md](docs/journal-de-bord.md), [docs/registre-risques.md](docs/registre-risques.md), `eval/results/redteam.md` |
| 6. Estimation des coûts et de la latence | [docs/couts-latence.md](docs/couts-latence.md) |
| 7. Décision sur le plan de travail et le cas d'usage | [docs/plan-de-travail.md](docs/plan-de-travail.md), [docs/decision-cas-usage.md](docs/decision-cas-usage.md) |
| 8. Démo | [docs/demo-7min.md](docs/demo-7min.md) |
| 9. Note de recommandation | [docs/note-recommandation.md](docs/note-recommandation.md) |
| Consigne pédagogique et séquence | [docs/consigne-pedagogique.md](docs/consigne-pedagogique.md) |
| Modèle local, matériel, écart de qualité | [docs/modele-local.md](docs/modele-local.md) |
| Tests utilisateurs (3 personnes) | [docs/tests-utilisateurs.md](docs/tests-utilisateurs.md) |

## Limites connues (honnêtes)

- Le contenu des 10 unités a été **rédigé pour le prototype** en suivant le programme S4. Ce n'est pas le manuel officiel du REB. Le pipeline sait ingérer les PDF officiels (couche texte, plus OCR avec `tesseract` pour les pages scannées) : il suffit de les déposer dans `content/pdf/`.
- Le kinyarwanda (interface, glossaire, traductions automatiques) **doit être relu** par un enseignant locuteur natif avant tout pilote.
- Le stockage est un fichier JSON : il suffit pour un pilote de quelques écoles sur un serveur, mais il faudra passer à PostgreSQL au-delà.
