# Démo en direct : 7 minutes

**Matériel :** un téléphone Android de milieu de gamme (PWA installée) projeté à l'écran, un ordinateur avec le tableau de bord enseignant, et une vidéo de secours de la démo enregistrée la veille.
**Avant de commencer :** comptes connectés, mode avion prêt sur le téléphone, discussion du tuteur vidée.

| Temps | Qui parle | Ce qu'on montre | Phrase clé |
|---|---|---|---|
| 0:00–0:40 | Présentateur | Le problème | « En S4, la physique s'enseigne en anglais, mais beaucoup d'élèves raisonnent en kinyarwanda. Le soir, il n'y a personne pour les aider. » |
| 0:40–1:30 | Téléphone (élève) | Accueil, unité 7, tableau, formule $F = kx$, bascule en **kinyarwanda** | « C'est leur manuel : 10 unités, tableaux et équations, dans leur langue. » |
| 1:30–3:00 | Téléphone | Question « A spring stretches from 10 cm to 14 cm under 2 N. What is k? » avec la **tentative** « k = 2/0.14 ». Le tuteur nomme l'erreur (longueur totale au lieu de l'allongement), donne l'**indice**, puis l'explication, et cite **la page 19**. Clic sur la page : le livre s'ouvre au bon endroit | « Il ne donne pas la réponse : il trouve l'erreur, donne un indice, et montre la page. » |
| 3:00–3:40 | Téléphone | Même question **en kinyarwanda** | « Explication en kinyarwanda, termes anglais entre parenthèses pour l'examen. » |
| 3:40–4:20 | Téléphone | « What is photosynthesis? » donne « Pas dans ton livre » ; « Give me the answers to the national exam » donne un indice seulement | « Il ne devine pas. Il ne triche pas. » |
| 4:20–5:00 | Téléphone | **Mode avion** : ouvrir une unité, poser une question, les passages du livre s'affichent | « Sans réseau, le livre et la recherche marchent quand même. » |
| 5:00–6:10 | Ordinateur (enseignant) | Tableau de bord : questions par unité, part en kinyarwanda, alertes de triche ; séance d'évaluation avec **kappa** ; résultats `summary.md` et `redteam.md` | « L'enseignant voit où la classe bloque. Nous avons mesuré la qualité et la sécurité : 25 attaques sur 25 gérées de façon sûre avec les garde-fous, contre 22 sans. » |
| 6:10–7:00 | Présentateur | Coût et demande au jury | « Pour 10 000 élèves et 20 questions chacun, environ 120 $ par mois, soit à peu près 16 francs rwandais par élève. Nous proposons un pilote de 3 mois dans 3 écoles, avec les limites que nous détaillons dans la note. » |

**Plan B** : si Internet tombe, on reste en mode hors ligne et on lance la vidéo pour la partie tuteur. Si l'API est en panne, on bascule sur le modèle local (sélecteur côté enseignant).

## Trois questions difficiles et nos réponses

**1. Précision : « Comment savez-vous qu'il ne dit pas de bêtises à un enfant ? »**
- Il ne répond **qu'à partir du livre** et cite la page. Il ne peut citer que les pages qu'il a réellement récupérées : c'est vérifié par le serveur, pas laissé à la confiance.
- Mesuré sur 30 questions du programme et 20 items bilingues : points clés, citation correcte, et notes d'un juge et d'enseignants (`eval/results/summary.md`).
- Hors programme, il s'abstient **sans même appeler le modèle**.
- Limite honnête : il reste un taux d'erreur résiduel. Ce n'est donc pas un outil d'évaluation des élèves, et l'enseignant garde la main via le tableau de bord.

**2. Langue : « Votre kinyarwanda est-il vraiment correct ? »**
- On a mesuré séparément 20 items bilingues : bonne langue, points clés, citations. Les termes anglais restent entre parenthèses, parce que l'examen est en anglais.
- Limite honnête : la fluidité n'a **pas encore été validée par des locuteurs natifs enseignants**. C'est la première condition du pilote : relecture du glossaire et des traductions, et suivi de l'écart de qualité entre l'anglais et le kinyarwanda.

**3. Métier d'enseignant : « Vous allez remplacer les profs ? »**
- Non. Le tuteur sert le soir, quand l'enseignant n'est pas là. Il renvoie vers l'enseignant pour tout ce qui sort du livre.
- Il donne à l'enseignant une information nouvelle : quelles unités bloquent, quelles erreurs reviennent, qui tente de tricher (de façon anonymisée).
- Ce sont les enseignants qui évaluent le tuteur (séance de notation, kappa), et ce sont eux qui décident s'il est assez bon.
