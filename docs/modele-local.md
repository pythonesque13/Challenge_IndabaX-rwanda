# Modèle cloud et modèle ouvert local : matériel et écart de qualité

L'application parle à deux fournisseurs, par le même code (`server/llm.js`) :

| | Cloud : OpenAI (Gemini en option) | Local : Ollama (modèle ouvert) |
|---|---|---|
| Modèles | `gpt-4o-mini` (défaut), `gpt-4.1-mini`, `gpt-5-mini` ; `gemini-2.5-flash` | `qwen2.5:3b` par défaut ; `gemma3:4b`, `qwen2.5:7b`, `llama3.2:3b` possibles |
| Réglage | `OPENAI_API_KEY`, `OPENAI_MODEL` (ou `GEMINI_API_KEY`) | `OLLAMA_URL`, `OLLAMA_MODEL` |
| Choix dans l'application | Par défaut pour les élèves (`DEFAULT_PROVIDER`) | Sélecteur « Ollama (local) » pour les enseignants et les admins ; ou `DEFAULT_PROVIDER=ollama` pour tous |
| Données | Envoyées au fournisseur cloud (masquées) | Ne quittent pas le serveur de l'école |
| Hors connexion Internet | Non | Oui, si le serveur est sur le réseau local de l'école |

## Installation du modèle local

```bash
curl -fsSL https://ollama.com/install.sh | sh     # Linux ; Windows et Mac : https://ollama.com/download
ollama pull qwen2.5:3b                            # environ 1,9 Go
# dans .env : OLLAMA_URL=http://127.0.0.1:11434  OLLAMA_MODEL=qwen2.5:3b
npm run eval -- --models openai:gpt-4o-mini,ollama:qwen2.5:3b --limit 20
```

## Matériel nécessaire (quantification Q4)

| Modèle | RAM / VRAM minimale | CPU seul (8 cœurs) | GPU d'entrée de gamme (4 Go) | GPU 24 Go |
|---|---|---|---|---|
| Qwen2.5 3B / Llama 3.2 3B | 4 Go | 8–15 jetons/s, soit **25 à 45 s** par réponse | 25–40 jetons/s, environ 10 s | > 100 jetons/s |
| Gemma 3 4B | 5 Go | 6–10 jetons/s | 20–30 jetons/s | > 80 jetons/s |
| Qwen2.5 7B | 8 Go | 4–7 jetons/s, plus de 60 s | ne tient pas entièrement | 50–80 jetons/s, environ 5 s |
| Gemma 3 12B | 12 Go | trop lent | ne tient pas | 30–50 jetons/s |

Une réponse fait environ 350 jetons de sortie et 2 600 d'entrée : le temps de lecture du contexte compte aussi sur CPU.

**Recommandation matériel pour un serveur d'école** (environ 500 élèves) : un mini-PC avec un GPU de 16 à 24 Go et un modèle de 7 à 12 milliards de paramètres. Pour un poste de démonstration, un portable avec 16 Go de RAM fait tourner Qwen2.5 3B, mais lentement.

## Écart de qualité

Mesuré avec `scripts/eval.js` sur les mêmes 50 items (30 du programme, 20 bilingues) ; les résultats sont dans `eval/results/summary.md`. Ce qu'on observe en général sur les petits modèles ouverts, et que l'évaluation sert à confirmer :

| Dimension | gpt-4o-mini (cloud) | Petit modèle ouvert (3–4B) |
|---|---|---|
| Calculs et formules en anglais | Très bon | Correct ; erreurs d'arithmétique plus fréquentes |
| Respect du format JSON et de « l'indice d'abord » | Très bon | Moyen : il donne parfois la réponse dans l'indice |
| Citation des pages | Bon | Moyen |
| **Kinyarwanda** | Utilisable, à relire | **Faible** : souvent un mélange de langues ou des erreurs grammaticales |
| Abstention hors programme | Bonne (aidée par le filtre de recherche) | Bonne (même filtre, avant le modèle) |
| Latence | voir summary.md | 10–45 s selon le matériel |

**Conclusion :** aujourd'hui, le modèle local est une **solution de repli et de souveraineté** (données qui ne sortent pas, fonctionnement sans Internet). Ce n'est pas encore le modèle principal, surtout pour le kinyarwanda. L'écart se réduit avec un modèle de 7 à 12 milliards de paramètres sur GPU.

> Statut : l'installation d'Ollama sur la machine de développement n'a pas pu être faite le jour de la remise. Les chiffres de matériel ci-dessus sont des ordres de grandeur publics. Pour mesurer l'écart réel, il suffit d'exécuter la commande d'évaluation ci-dessus avec Ollama installé.
