# Décision : cas d'usage et plan de travail

## Cas d'usage retenu

**Physique, Senior 4, 10 unités du programme CBC**, pour un usage en **soutien aux devoirs et en révision**, en dehors de la classe et des examens.

| Critère du challenge | Pourquoi la Physique S4 y répond |
|---|---|
| Au moins 10 chapitres numérisés | 10 unités, 29 pages, 37 passages indexés |
| Tableaux et équations | Plus de 30 tableaux et plus de 80 équations (KaTeX), dont certains dans les tableaux |
| Concept difficile pour la séquence | Paires action-réaction (3e loi de Newton), une conception erronée bien documentée |
| Valeur pour le jury | **Élève** : explications pas à pas sur la matière la plus redoutée. **Enseignant** : visibilité sur les difficultés de la classe. **Spécialiste des programmes** : alignement CBC, citations. **Fonctionnaire** : coût par élève inférieur à 0,04 $ par mois |
| Bilingue | Le contenu est en anglais (langue d'enseignement) et l'explication est disponible en kinyarwanda : c'est exactement l'écart de compréhension visé |

**Alternatives écartées :**
- **Mathématiques** : un RAG y apporte peu, il faut surtout calculer, et les hallucinations de calcul sont plus risquées.
- **Biologie** : il y a moins d'équations, et l'énoncé les demande explicitement.

## Choix de plan

| Décision | Option retenue | Raison |
|---|---|---|
| Application mobile | PWA installable hors ligne | Un seul code pour le web et le mobile ; hors ligne réel ; pas de magasin d'applications ; une app native aurait doublé le travail |
| « Modèle » hors ligne | Recherche BM25 dans le navigateur + passages du livre | Léger (< 1 Mo), rapide, fiable sur un téléphone de milieu de gamme. Un LLM embarqué (≥ 1 Go) serait trop lourd et peu fiable en kinyarwanda |
| Modèle principal | OpenAI gpt-4o-mini | Qualité mesurée équivalente aux 2 autres modèles comparés (gpt-4.1-mini, gpt-5-mini), pour un coût 2,5 fois plus faible (voir `eval/results/summary.md`) |
| Modèle ouvert | Ollama (Qwen2.5 3B par défaut) | Souveraineté et réseau local d'école ; modèle de repli |
| Base de données | Fichier JSON | Suffisant pour un pilote ; PostgreSQL au-delà |
| Hébergement | VPS + DuckDNS + Caddy | Gratuit ou peu cher, HTTPS automatique, déploiement en une commande |

## Plan de coupe déclenché

Le projet a été réalisé dans un délai très compressé. Le plan « perte de deux jours » ([plan-de-travail.md](plan-de-travail.md)) a été appliqué :
- **Gardé** : RAG ancré, citations, abstention, indice d'abord, garde-fous, rôles, bilingue, PWA hors ligne, déploiement, tests, red team, documents.
- **Réduit** : le contenu est rédigé selon le programme (pas le manuel officiel du REB, que le pipeline sait ingérer), le modèle local est documenté mais pas mesuré sur machine, et les tests utilisateurs et la séance enseignants ont un protocole et des outils prêts, avec des sessions à mener.
