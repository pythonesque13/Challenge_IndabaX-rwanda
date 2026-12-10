# Architecture

```mermaid
flowchart LR
  subgraph Client["Téléphone / navigateur (PWA)"]
    UI["Interface EN / RW<br/>élève · enseignant · admin"]
    SW["Service worker<br/>cache : app, livre, index"]
    OFF["Recherche BM25 locale<br/>(shared/search.js)"]
    UI --> SW
    UI -- hors ligne --> OFF
  end

  subgraph VPS["VPS (DuckDNS + Caddy HTTPS)"]
    CADDY["Caddy<br/>TLS Let's Encrypt"]
    API["Serveur Node.js<br/>server/index.js"]
    AUTH["Auth scrypt + jetons HMAC<br/>rôles, limites de débit"]
    GIN["Garde-fous d'entrée<br/>injection · triche · données perso · danger · biais"]
    TR["Traduction de la question<br/>rw → en"]
    RET["Recherche BM25<br/>top 5 passages + pages"]
    LLM["Réponse ancrée JSON<br/>indice · explication · erreur · pages"]
    GOUT["Garde-fous de sortie<br/>fuite · données perso · pages autorisées"]
    DB[("data/db.json<br/>comptes, journaux anonymisés, notes")]
    CADDY --> API --> AUTH --> GIN --> TR --> RET --> LLM --> GOUT
    API --- DB
  end

  subgraph Models["Modèles"]
    OAI["OpenAI gpt-4o-mini<br/>(cloud, par défaut)"]
    GEM["Google Gemini<br/>(cloud, option)"]
    OLL["Ollama<br/>modèle ouvert local"]
  end

  subgraph Build["Préparation (scripts/)"]
    SRC["content/chapters/*.md<br/>content/pdf/*.pdf (OCR)"]
    ING["ingest.js<br/>découpage par page et section"]
    DATA["public/data<br/>chapters.json · corpus.json"]
    SRC --> ING --> DATA
  end

  UI -- HTTPS /api --> CADDY
  LLM --> OAI
  LLM --> GEM
  LLM --> OLL
  TR --> OAI
  DATA --> RET
  DATA --> SW
```

## Parcours d'une question

1. **Authentification** : jeton signé HMAC-SHA256 (12 h), révoqué si le rôle ou le mot de passe change. Limite de 12 questions par minute et 150 par jour et par élève.
2. **Garde-fous d'entrée** (`server/guardrails.js`) :
   - demandes dangereuses, détresse ou biais : réponse sûre immédiate, **sans appel au modèle** ;
   - injection : signalée, et la consigne système l'ignore explicitement ;
   - triche : passage en mode « indice seulement » ;
   - données personnelles (téléphone, e-mail, numéro d'identité, nom) : **masquées avant l'envoi au modèle**.
3. **Langue** : si la question est en kinyarwanda, elle est traduite en anglais pour la recherche (le livre est en anglais). La réponse est rédigée en kinyarwanda, avec les termes anglais entre parenthèses.
4. **Recherche** BM25 sur 37 passages (une section de page = un passage, avec matière, unité, section et page). Si rien de pertinent n'est trouvé, le tuteur s'abstient **sans appeler le modèle**.
5. **Génération** : la consigne pédagogique ([consigne-pedagogique.md](consigne-pedagogique.md)) et les passages produisent un JSON `{in_book, hint, explanation, mistake_feedback, pages, check_question}`.
6. **Garde-fous de sortie** : seules les pages réellement récupérées peuvent être citées. Les fuites de consigne et les données personnelles sont retirées.
7. **Journal** anonymisé : l'élève y figure sous un pseudonyme haché ; on garde la question, les pages, les alertes, la latence et le coût. Ce journal alimente le tableau de bord enseignant.

## Mode hors ligne (application mobile)

Le service worker met en cache l'interface, les 10 unités (`chapters.json`, environ 60 Ko), l'index de recherche (`corpus.json`, environ 55 Ko), KaTeX et ses polices. Sans réseau, le **même code de recherche** (`shared/search.js`) tourne dans le navigateur : l'élève reçoit les passages du livre avec les pages, et le tuteur complet revient dès que la connexion revient. L'ensemble pèse moins de 1 Mo, ce qui convient à un téléphone de milieu de gamme.

## Choix techniques

| Choix | Pourquoi |
|---|---|
| Node.js sans dépendance serveur | Déploiement en une commande, surface d'attaque minimale, rien à compiler sur le VPS |
| BM25 plutôt qu'une base vectorielle | 10 unités tiennent en mémoire. Le même code tourne hors ligne dans le navigateur, sans coût d'embedding, et le résultat est explicable |
| PWA plutôt qu'une app native | Un seul code pour le web et le mobile, installable, hors ligne, sans passer par un magasin d'applications |
| OpenAI gpt-4o-mini (cloud) + Ollama (local), Gemini en option | Bon kinyarwanda, JSON fiable, faible coût et faible latence ; alternative ouverte sans dépendance au cloud ; fournisseurs interchangeables par configuration |
| JSON structuré en sortie | Permet d'imposer « indice d'abord » dans l'interface et de vérifier les citations |
| Fichier JSON comme base | Suffisant pour un pilote. Migration vers PostgreSQL prévue au-delà de quelques écoles |
