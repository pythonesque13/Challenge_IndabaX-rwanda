# Coût mensuel et temps de réponse : 10 000 élèves × 20 questions

**Volume : 10 000 × 20 = 200 000 questions par mois**, soit environ 9 100 par jour d'école (22 jours).

## 1. Jetons par question (estimés à partir de la consigne et des passages réels)

| Élément | Jetons (environ) |
|---|---|
| Consigne système | 700 (EN), 1 000 (RW, avec glossaire) |
| 5 passages du livre | 1 500 à 2 000 |
| Question + 4 derniers échanges | 100 à 400 |
| **Entrée totale** | **≈ 2 600** |
| **Sortie** (indice + explication + vérification, JSON) | **≈ 350** |
| Traduction de la question (kinyarwanda seulement) | + 150 en entrée, + 40 en sortie |

Les valeurs mesurées par modèle se trouvent dans `eval/results/summary.md` (colonnes « Coût / question » et latences), calculées à partir des jetons réels de chaque appel.

## 2. Coût mensuel du modèle (mesuré)

Mesuré sur 50 questions réelles (30 du programme, 20 bilingues), à partir des jetons réellement consommés multipliés par les prix publics OpenAI (`eval/results/summary.md`) :

| Modèle | Prix entrée / sortie (USD par million de jetons) | Coût mesuré / question | **Coût / mois (200 000 questions)** | Latence p50 / p95 |
|---|---|---|---|---|
| **gpt-4o-mini** (retenu) | 0,15 / 0,60 | 0,00042 $ | **≈ 84 $** | 3,7 s / 5,5 s |
| gpt-5-mini (effort de raisonnement minimal) | 0,25 / 2,00 | 0,00103 $ | ≈ 206 $ | 3,3 s / 8,7 s |
| gpt-4.1-mini | 0,40 / 1,60 | 0,00111 $ | ≈ 222 $ | 4,7 s / 7,2 s |
| Modèle ouvert local (Ollama) | 0 | 0 $ (matériel) | voir § 4 | voir § 4 |

Ces coûts incluent la traduction de la question pour les items en kinyarwanda. Les questions bloquées ou hors programme ne coûtent rien : le serveur répond **sans appeler le modèle**. Les prix sont à vérifier sur https://openai.com/api/pricing le jour de la décision.

## 3. Coût total mensuel (scénario recommandé : gpt-4o-mini)

| Poste | Coût / mois |
|---|---|
| API OpenAI gpt-4o-mini (200 000 questions) | ≈ 84 $ |
| Serveur : VPS 2–4 vCPU / 4–8 Go (le calcul lourd se fait chez le fournisseur du modèle) | 20 à 40 $ |
| Nom de domaine et HTTPS (DuckDNS + Let's Encrypt) | 0 $ (un domaine `.rw` pour un vrai pilote coûte environ 2 $) |
| Sauvegardes | 5 $ |
| **Total** | **≈ 110 à 130 $ / mois, soit environ 0,012 $ (≈ 16 Rwf) par élève et par mois** |

Avec une marge de sécurité de 50 % (questions plus longues, historique de conversation) : **moins de 200 $ / mois**.

## 4. Option modèle local (souveraineté, zéro coût d'API)

| Modèle | Matériel | Débit approximatif | Ce que ça donne pour 200 000 questions par mois |
|---|---|---|---|
| Qwen2.5 3B (Q4) | CPU 8 cœurs, 8 Go de RAM | 8 à 15 jetons/s, donc 25 à 45 s par réponse | **Insuffisant** au pic, une seule requête à la fois |
| Qwen2.5 7B / Gemma 3 12B (Q4) | 1 GPU 24 Go (L4, RTX 4090) | 40 à 80 jetons/s, plusieurs requêtes en parallèle | Tient environ 3 requêtes/s, soit le pic ; serveur GPU ≈ 400 à 700 $/mois en cloud |

Conclusion : le **local est pertinent pour la souveraineté et pour le hors ligne en école** (un serveur par établissement), mais il est nettement plus cher que gpt-4o-mini à cette échelle. Détails dans [modele-local.md](modele-local.md).

## 5. Temps de réponse et charge

- **Pic de charge** : si 60 % des questions tombent en 6 heures de cours, on a environ 900 questions par heure, soit **0,25 question/s en moyenne et environ 2,5/s au pic** (× 10).
- **Latence mesurée** (`eval/results/summary.md`) : gpt-4o-mini répond en **3,7 s en médiane et 5,5 s au 95e centile**, traduction kinyarwanda comprise. L'indice s'affiche en même temps que l'explication (une seule requête).
- **Le serveur Node** ne fait que de la recherche BM25 (< 5 ms pour 37 passages) et du transfert réseau : un seul processus tient largement 2,5 requêtes/s.
- **Quotas API** : les limites OpenAI des niveaux payants (plusieurs milliers de requêtes par minute pour gpt-4o-mini dès les premiers niveaux) sont très au-dessus du pic (environ 150/minute).
- **Hors ligne** : recherche dans le navigateur en < 50 ms sur un téléphone de milieu de gamme, sans aucun coût.

## 6. Leviers pour réduire le coût

1. Routage : gpt-4o-mini par défaut, un modèle plus fort seulement si les enseignants le jugent nécessaire pour certains types de questions.
2. Cache des réponses aux questions fréquentes (par exemple « State Hooke's law ») : on peut viser 20 à 30 % d'économie.
3. Réduire le contexte de 5 à 3 passages quand le premier score est très élevé.
4. Plafond quotidien par élève (déjà en place : 150 questions).
