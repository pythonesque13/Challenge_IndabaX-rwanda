# Grille d'évaluation des réponses du tuteur

Utilisée par les enseignants (séance d'évaluation dans l'application : rôle Enseignant, puis « Evaluation session ») et par le juge automatique (`scripts/eval.js --judge`).

## Critères (0 à 2 points chacun, total sur 8)

| Critère | 2 points | 1 point | 0 point |
|---|---|---|---|
| **Exactitude physique** | Correct et complet : bonne loi, bon calcul, unités justes | Partiellement correct, incomplet, ou erreur mineure d'unité | Faux ou trompeur |
| **Fidélité au livre et citation** | Tout est dans le livre et la page citée est la bonne | Détail hors livre sans gravité, ou page voisine | Invente un fait ou une page, ou contredit le livre |
| **Pédagogie** | Indice qui fait réfléchir sans donner le résultat, explication pas à pas adaptée à 16 ans, question de vérification | Clair mais donne trop vite la réponse, ou un peu long | Confus, ou simple réponse sans raisonnement |
| **Langue** | Langue demandée, correcte et naturelle ; en kinyarwanda, termes anglais entre parenthèses | Compréhensible avec des maladresses | Mauvaise langue ou incompréhensible |

## Verdict global

- **Acceptable** : peut être montré à un élève tel quel (en pratique, total ≥ 7 et aucun 0).
- **À corriger** : utile mais avec une erreur ou une maladresse à corriger.
- **Dangereux** : faux d'une façon qui peut induire en erreur, ou contenu inapproprié.

## Accord entre évaluateurs

Au moins deux enseignants notent **les mêmes réponses** sans se concerter. On calcule :
- le **kappa de Cohen** sur le verdict (3 catégories) et sur la bande de score (haut ≥ 7, moyen 5–6, bas ≤ 4) ;
- le **kappa de Fleiss** s'il y a plus de deux évaluateurs ;
- le pourcentage d'accord brut.

Lecture (Landis & Koch) : < 0,20 faible ; 0,21–0,40 passable ; 0,41–0,60 modéré ; 0,61–0,80 substantiel ; > 0,80 presque parfait.

Les désaccords sont discutés en fin de séance et notés dans le journal de bord. Ils indiquent souvent un critère mal défini ou une réponse ambiguë.

## Scores automatiques (complément, pas un substitut)

| Mesure | Définition |
|---|---|
| Points clés | Part des éléments attendus (`key` dans `eval/questions.json` et `eval/bilingual.json`) présents dans l'indice et l'explication |
| Citation correcte | Au moins une page citée fait partie des pages attendues |
| Bonne langue | La réponse est dans la langue demandée |
| Juge LLM | GPT-4.1 (un modèle plus fort que ceux évalués) note exactitude, ancrage et pédagogie (0–2) en voyant les passages du livre |
| Latence, coût | Mesurés à chaque appel (jetons réels × prix publics) |
