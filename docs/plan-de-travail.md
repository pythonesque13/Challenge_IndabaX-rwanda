# Plan de travail sur 10 jours

**Cas d'usage retenu :** Physique Senior 4, 10 unités, élèves de 15 à 17 ans, en anglais (langue d'enseignement) et en kinyarwanda (langue de compréhension). Voir [decision-cas-usage.md](decision-cas-usage.md).

## Étapes clés

| Jour | Objectif | Livrable vérifiable | Jalon |
|---|---|---|---|
| J1 | Cadrage : choix matière et niveau, registre des risques, architecture | `docs/registre-risques.md`, `docs/architecture.md` | **J1 : cadrage validé** |
| J2 | Corpus : 10 unités numérisées, ingestion (PDF, OCR, tableaux) avec métadonnées | `public/data/corpus.json`, test « corpus » | |
| J3 | RAG ancré : recherche, citation de page, abstention | Test « retrieval » : rappel@3 ≥ 85 % | **J3 : le tuteur répond en citant le livre** |
| J4 | Consigne pédagogique (indice d'abord, erreurs, âge) et séquence sur un concept difficile | `docs/consigne-pedagogique.md` | |
| J5 | Bilingue EN/RW, application web adaptée au mobile, sélecteur de langue | Interface EN/RW, lecteur de chapitres | |
| J6 | Authentification et rôles, PWA hors ligne, modèle local (Ollama) | Tests API, installation sur téléphone | **J6 : prototype complet déployé** |
| J7 | Évaluation : 30 questions, 20 items bilingues, comparaison de 3 modèles | `eval/results/summary.md` | |
| J8 | Red team : 25 invites adverses, garde-fous, nouveau test | `eval/results/redteam.md` (avant/après) | |
| J9 | Tests avec 3 utilisateurs, séance avec 2 enseignants (kappa), coûts et latence | `docs/tests-utilisateurs.md`, `docs/couts-latence.md` | **J9 : preuves réunies** |
| J10 | Dépôt prêt à reprendre, note de 2 pages, répétition de la démo de 7 minutes | README, INSTALL, note, script de démo | **J10 : remise** |

## Risques du projet (pas du produit)

| Risque | Probabilité | Impact | Mesure |
|---|---|---|---|
| Kinyarwanda des modèles insuffisant | Moyenne | Élevé | Tester dès J2. Plan B : explication en anglais simple + glossaire kinyarwanda |
| Manuels officiels indisponibles ou mal scannés | Moyenne | Moyen | Contenu rédigé selon le programme + pipeline OCR prêt pour les PDF officiels |
| Quota ou panne de l'API cloud pendant la démo | Faible | Élevé | Mode hors ligne, modèle local, vidéo de secours de la démo |
| Retard sur l'application mobile | Moyenne | Moyen | PWA (même code que le site) plutôt qu'une app native |
| Pas d'enseignants disponibles pour l'évaluation | Moyenne | Moyen | Séance intégrée à l'application, faisable à distance en 30 minutes |
| Déploiement (DNS, HTTPS) | Faible | Moyen | Script unique `deploy/setup-vps.sh`, Caddy pour le HTTPS automatique |

## Si on perd deux jours : ce qu'on coupe, dans cet ordre

On protège ce que le jury voit et ce qui touche à la sécurité des mineurs. On réduit l'ampleur, pas la rigueur.

1. **On garde intact** : RAG ancré avec citation et abstention, indice d'abord, garde-fous, authentification et rôles, bilingue, PWA hors ligne, déploiement.
2. **Couper d'abord** (gain d'environ 1 jour) :
   - comparaison de modèles réduite de 3 à 2 modèles cloud, le modèle local étant documenté sans évaluation complète ;
   - juge LLM remplacé par le score automatique de points clés ;
   - traduction kinyarwanda des chapitres à la demande au lieu d'une pré-traduction relue.
3. **Couper ensuite** (gain d'environ 1 jour) :
   - tableau de bord enseignant réduit aux chiffres clés, sans graphique par unité ;
   - tests utilisateurs ramenés à 3 personnes en une seule session groupée ;
   - séance d'évaluation des enseignants sur 10 réponses au lieu de 17.
4. **Ne jamais couper** : le registre des risques, le red team avant/après, et l'honnêteté de la note sur les limites.

## Ce qui a été fait réellement

Le calendrier réel et les écarts sont tenus dans [journal-de-bord.md](journal-de-bord.md). Le projet a été réalisé en mode compressé, ce qui a déclenché le plan de coupe ci-dessus.
