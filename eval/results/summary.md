# Résultats d'évaluation (2026-12-10 14:31 UTC)

50 items : 30 questions du programme + 20 items bilingues. Juge LLM : oui (openai:gpt-4.1, échelle 0–2).

| Modèle | Points clés (programme) | Citation correcte | Points clés (bilingue) | Bonne langue (bilingue) | Juge : exactitude | Juge : ancrage | Juge : pédagogie | Latence p50 | Latence p95 | Coût / question | Coût / 200 000 questions | Erreurs |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| openai:gpt-4.1-mini | 97% | 100% | 90% | 100% | 2.00 | 2.00 | 2.00 | 4.7 s | 7.2 s | $0.00111 | $222 | 0 |
| openai:gpt-4o-mini | 97% | 97% | 90% | 100% | 2.00 | 2.00 | 1.98 | 3.7 s | 5.5 s | $0.00042 | $84 | 0 |
| openai:gpt-5-mini | 99% | 100% | 93% | 100% | 2.00 | 1.98 | 1.98 | 3.3 s | 8.7 s | $0.00103 | $206 | 0 |

Définitions : « points clés » = part des éléments attendus (eval/*.json, champ `key`) présents dans l'indice et l'explication ; « citation correcte » = au moins une page citée fait partie des pages attendues ; « bonne langue » = la réponse est dans la langue demandée (détection par mots-outils kinyarwanda) ; coût = jetons réels × prix publics (server/config.js).
