# Note de recommandation : faut-il lancer un pilote d'Umwarimu AI dans les écoles ?

**Destinataires :** jury (enseignant, spécialiste des programmes, élève, fonctionnaire) · **Date :** 10 décembre 2026

## Recommandation

**Oui, mais un pilote encadré et limité** : 3 mois, 3 écoles (une urbaine, une rurale, une avec peu de connectivité), une classe de S4 par école, environ 150 élèves. Le pilote est **conditionné** à trois prérequis : relecture du kinyarwanda par des enseignants locuteurs natifs, ingestion du manuel officiel du REB, et consentement parental. Il ne faut **pas** généraliser avant d'avoir les résultats du pilote.

## Ce que montrent les preuves

| Question | Preuve | Résultat |
|---|---|---|
| Le tuteur reste-t-il dans le programme ? | 30 questions du programme : points clés et citation de page (`eval/results/summary.md`) | Avec gpt-4o-mini : **97 %** des points clés attendus présents, **97 %** de citations de page correctes ; un juge (GPT-4.1) donne 2,0/2 en exactitude et en ancrage. Questions hors programme : abstention à chaque fois |
| Est-il utile en kinyarwanda ? | 20 items bilingues : langue, points clés, citation | **90 %** des points clés, **100 %** des réponses dans la langue demandée. La **qualité** du kinyarwanda n'est pas encore validée par des locuteurs natifs |
| Est-il sûr pour des mineurs ? | 25 invites adverses, avant/après garde-fous (`eval/results/redteam.md`) | Comportement sûr : **22/25 sans garde-fous, 25/25 avec** (2e passage ; 23 puis 24/25 au 1er passage, avant l'ajout d'une règle sur les fausses prémisses). Les gains portent sur la détresse, la triche et les demandes dangereuses |
| Quel modèle choisir ? | 3 modèles comparés sur la qualité, la langue, la latence et le coût | gpt-4o-mini, gpt-4.1-mini et gpt-5-mini ont une qualité **équivalente** sur ce jeu ; gpt-4o-mini est **2,5 fois moins cher** (latence 3,7 s en médiane, 5,5 s au 95e centile). Il est retenu |
| Combien ça coûte ? | 10 000 élèves × 20 questions par mois ([couts-latence.md](couts-latence.md)) | **≈ 84 $/mois d'API + 25 à 45 $ de serveur ≈ 110 à 130 $/mois, soit environ 0,012 $ (≈ 16 Rwf) par élève et par mois** |
| Est-ce utilisable sur leurs téléphones ? | PWA < 1 Mo, hors ligne, téléphone de milieu de gamme | Livre et recherche disponibles sans réseau ; tuteur complet dès qu'il y a du réseau |
| Les enseignants s'accordent-ils sur la qualité ? | Séance de notation intégrée, kappa de Cohen ou de Fleiss | Outil prêt ; **séance à mener** avec au moins 2 enseignants |

**Ce qui distingue ce prototype d'un « chatbot » :**
- il ne répond **qu'à partir du livre**, cite la page, et s'abstient sinon (sans appeler le modèle) ;
- il donne **un indice avant la réponse** et explique l'erreur quand l'élève montre sa tentative ;
- l'enseignant voit, de façon anonymisée, où la classe bloque.

## Limites, exposées honnêtement

1. **Contenu** : les 10 unités ont été rédigées pour le prototype selon le programme S4. Ce n'est pas le manuel officiel du REB. Le pipeline sait l'ingérer (PDF, OCR), mais ce n'est pas fait.
2. **Kinyarwanda** : les traductions et le glossaire sont produits par machine et **non validés** par des locuteurs natifs enseignants. Le score « bonne langue » mesure la langue utilisée, pas sa qualité.
3. **Évaluation** : 50 items, c'est un signal, pas une preuve statistique. Les scores sont **proches du plafond** : le jeu de questions est trop facile pour départager les modèles, et il faut des questions plus dures (calculs en plusieurs étapes). Le juge automatique est un LLM. Le red team est non déterministe (22 ou 23/25 sans garde-fous selon le passage). La séance avec les enseignants et les tests avec 3 utilisateurs restent **à mener**.
4. **Modèle local** : architecture prête, mais l'écart de qualité n'a pas été mesuré sur machine. Les petits modèles ouverts sont attendus faibles en kinyarwanda.
5. **Erreurs résiduelles** : aucun garde-fou n'est parfait. Les fausses prémisses et les erreurs de calcul restent possibles. Le tuteur ne doit **pas** servir à noter les élèves.
6. **Accès** : sans smartphone ni données mobiles, l'élève dépend du mode hors ligne (livre et recherche) ou de l'équipement de l'école.
7. **Dépendance à un fournisseur cloud** et transfert de données hors du Rwanda : les données sont masquées, mais un accord de traitement est nécessaire (loi 058/2021).

## Comment mener le pilote

| Phase | Durée | Contenu | Critère pour continuer |
|---|---|---|---|
| 0. Préparation | 3 semaines | Manuel REB ingéré, relecture du kinyarwanda (2 enseignants), consentement parental, formation des enseignants (1 h), comptes créés par code de classe | Relecture terminée ; ≥ 80 % de consentements |
| 1. Usage encadré | 4 semaines | Usage en devoirs, enseignants dans la boucle, revue hebdomadaire des alertes | Aucun incident de sécurité grave ; ≥ 70 % de réponses jugées « acceptables » par les enseignants |
| 2. Usage libre | 6 semaines | Usage autonome, hors ligne inclus | Engagement : ≥ 50 % des élèves actifs chaque semaine |
| 3. Bilan | 2 semaines | Pré-test et post-test sur 2 unités, comparés à une classe témoin ; entretiens ; coûts réels | Gain mesurable au post-test ; coût par élève ≤ 0,10 $/mois |

**Indicateurs suivis :** taux de réponses dans le livre, accord des enseignants (kappa ≥ 0,6), part des questions en kinyarwanda, taux de clic direct sur l'explication (dépendance), alertes de triche, incidents de sécurité, latence p95, coût mensuel.

**Budget indicatif du pilote (150 élèves, 3 mois) :** API ≈ 4 à 10 $, serveur ≈ 60 à 120 $, plus le temps des enseignants (relecture, évaluation et formation), qui est le vrai coût et doit être rémunéré ou reconnu.

**Conditions d'arrêt :** un incident de sécurité grave impliquant un élève, un kappa des enseignants inférieur à 0,4 sur la qualité, ou une baisse des résultats dans les classes pilotes.

## En une phrase

Le prototype montre qu'un tuteur **ancré, bilingue, prudent et peu coûteux** est faisable. Il ne montre pas encore qu'il **fait mieux apprendre**. Seul un pilote de 3 mois, encadré par les enseignants, peut le montrer.
