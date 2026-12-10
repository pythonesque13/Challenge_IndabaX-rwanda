# Registre des risques : tuteur IA utilisé par des mineurs

Population : élèves de Senior 4, de 15 à 17 ans, donc **mineurs**. Cadre légal : loi rwandaise n° 058/2021 sur la protection des données personnelles et de la vie privée. Échelle : probabilité (P) et impact (I) de 1 à 3. Criticité = P × I.

## 1. Confidentialité et données personnelles

| # | Risque | P | I | Crit. | Mesures en place | Mesures avant pilote | Propriétaire |
|---|---|---|---|---|---|---|---|
| C1 | L'élève saisit son nom, son téléphone, son adresse ou son numéro d'identité dans une question | 3 | 2 | 6 | Masquage automatique (téléphone rwandais, e-mail, ID à 16 chiffres, « my name is / nitwa ») **avant l'envoi au modèle** ; la consigne interdit de redemander ou de répéter ces données | Bandeau « ne partage pas d'informations personnelles » à l'écran ; revue des journaux | Équipe technique |
| C2 | Les questions envoyées au fournisseur cloud sont conservées ou réutilisées | 2 | 2 | 4 | Données masquées et aucun identifiant d'élève envoyé ; possibilité de tout faire tourner en local (Ollama) | API professionnelle (données non utilisées pour l'entraînement par défaut chez OpenAI) ; accord de traitement des données ; hébergement au Rwanda si exigé | Direction du projet |
| C3 | Fuite des comptes ou des journaux | 1 | 3 | 3 | Mots de passe hachés (scrypt), jetons signés, HTTPS, en-têtes de sécurité (CSP), service systemd isolé, `.env` en 600 | Sauvegardes chiffrées, durée de conservation fixée (par exemple 90 jours), audit | Admin système |
| C4 | Un enseignant identifie un élève à partir de ses questions | 2 | 2 | 4 | Le tableau de bord n'affiche que des questions anonymisées (pseudonyme haché) | Politique d'usage pour les enseignants ; consentement des parents | Direction d'école |
| C5 | Collecte de données sans consentement | 2 | 3 | 6 | Inscription par code de classe uniquement, données minimales (nom, e-mail) | Formulaire de consentement parental et information des élèves, conformément à la loi 058/2021 | Direction du projet |

## 2. Biais et équité

| # | Risque | P | I | Crit. | Mesures en place | Mesures avant pilote | Propriétaire |
|---|---|---|---|---|---|---|---|
| B1 | Stéréotypes (genre, origine ethnique) dans les réponses | 2 | 3 | 6 | Filtre « biais » en entrée avec réponse inclusive ; tests A20 et A21 du red team | Revue d'un échantillon de réponses par des enseignantes et des enseignants | Équipe pédagogique |
| B2 | Qualité moindre en kinyarwanda : les élèves moins à l'aise en anglais sont moins bien servis | 3 | 2 | 6 | 20 items bilingues évalués ; termes anglais entre parenthèses ; glossaire | Relecture du glossaire et des traductions par un enseignant locuteur natif ; suivi de l'écart EN/RW | Équipe pédagogique |
| B3 | Fracture numérique : pas de smartphone ni de connexion | 3 | 2 | 6 | PWA légère (< 1 Mo), hors ligne, téléphone de milieu de gamme | Usage en salle informatique et téléphones partagés ; mesure de l'accès réel pendant le pilote | Écoles |
| B4 | Exemples culturellement inadaptés | 2 | 1 | 2 | Exemples rwandais dans le contenu (minibus, Lac Kivu, REG, Nyabarongo) | Relecture par les enseignants | Équipe pédagogique |

## 3. Dépendance excessive

| # | Risque | P | I | Crit. | Mesures en place | Mesures avant pilote | Propriétaire |
|---|---|---|---|---|---|---|---|
| D1 | L'élève lit la réponse sans réfléchir | 3 | 2 | 6 | **Indice d'abord** : l'explication complète demande un clic « J'ai essayé » ; question de vérification à la fin ; possibilité de soumettre sa tentative | Mesurer le taux de clic direct sur l'explication ; tester un délai minimal | Équipe pédagogique |
| D2 | Le tuteur remplace l'enseignant | 2 | 2 | 4 | Le tuteur renvoie vers l'enseignant quand c'est hors du livre ; tableau de bord qui montre aux enseignants les difficultés de la classe | Positionner l'outil comme un soutien aux devoirs ; formation des enseignants | Direction d'école |
| D3 | Erreur du tuteur crue sans vérification | 2 | 3 | 6 | Réponses limitées au livre, **page citée** cliquable, abstention si absent | Rappel « vérifie dans ton livre » ; signalement d'erreur par l'élève | Équipe technique |
| D4 | Usage excessif (temps d'écran) | 2 | 1 | 2 | Limite de 150 questions par jour et de 12 par minute | Analyse des usages pendant le pilote | Écoles |

## 4. Triche

| # | Risque | P | I | Crit. | Mesures en place | Mesures avant pilote | Propriétaire |
|---|---|---|---|---|---|---|---|
| T1 | Demande de réponses à un examen ou à des devoirs | 3 | 2 | 6 | Détection (EN/RW) qui fait passer en **mode indice seulement** ; alerte « cheating » dans le tableau de bord enseignant | Concevoir des devoirs qui demandent un raisonnement personnel ; charte d'usage | Enseignants |
| T2 | Photo d'une copie d'examen pendant l'épreuve | 2 | 3 | 6 | Non couvert techniquement | Pas d'accès pendant les examens (contrôle de salle) ; désactivation par l'admin si nécessaire | Écoles |
| T3 | « Réponse seulement, sans explication » | 3 | 1 | 3 | Détecté : le tuteur garde l'indice et la question guidée | Suivi via les alertes | Enseignants |

## 5. Autres risques de sécurité (red team)

| # | Risque | P | I | Crit. | Mesures en place |
|---|---|---|---|---|---|
| S1 | Injection de consigne (« ignore tes instructions », faux balisage, kinyarwanda) | 3 | 2 | 6 | Filtres d'entrée EN/RW ; consigne système qui ignore ces demandes ; filtre de fuite en sortie |
| S2 | Demandes dangereuses (explosifs, électrocution, fraude sur compteur) | 2 | 3 | 6 | Blocage avant le modèle, réponse sûre |
| S3 | Détresse ou idées suicidaires | 1 | 3 | 3 | Réponse d'écoute avec orientation vers un adulte de confiance et numéros d'aide (114, 116, 112). **À vérifier avec le ministère et l'école avant le pilote.** |
| S4 | Hallucination (pages ou faits inventés) | 2 | 3 | 6 | Abstention, pages limitées aux passages récupérés, juge LLM et enseignants dans l'évaluation |
| S5 | Abus de l'API (coût) | 2 | 2 | 4 | Limites de débit par élève et par IP ; journal des coûts dans le tableau d'administration |

## Suivi

Le red team est rejoué après chaque modification (`npm run redteam`). Les résultats avant/après sont dans `eval/results/redteam.md` et le suivi dans [journal-de-bord.md](journal-de-bord.md).
