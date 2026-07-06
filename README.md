# EventHub EEMI — API REST Node.js / Express / MongoDB

API REST de gestion d'événements développée avec Node.js, Express et MongoDB/Mongoose.

## Prérequis

- Node.js >= 18
- MongoDB en local ou MongoDB Atlas

## Installation

```bash
# Cloner le dépôt
git clone https://github.com/Quentin693/PartielNodejs.git
cd PartielNodejs

# Installer les dépendances
npm install

# Copier et configurer les variables d'environnement
cp .env.example .env
```

## Variables d'environnement (`.env`)

| Variable | Description | Exemple |
|---|---|---|
| `PORT` | Port du serveur | `3000` |
| `MONGODB_URI` | URI de connexion MongoDB | `mongodb://localhost:27017/eventhub` |
| `JWT_SECRET` | Clé secrète pour signer les JWT | `eventhub_super_secret_key_2026` |
| `JWT_EXPIRES_IN` | Durée de validité du token | `1h` |

## Lancement

```bash
# Production
npm start

# Développement (rechargement automatique)
npm run dev
```

## Tests

```bash
npm test
```

Les tests utilisent une base `eventhub_test` qui est supprimée après chaque exécution.

---

## Structure du projet

```
├── app.js                  # Configuration Express (middlewares, routes)
├── server.js               # Connexion MongoDB + démarrage serveur
├── .env                    # Variables d'environnement (non versionné)
├── .env.example            # Template des variables d'environnement
├── models/
│   ├── User.model.js       # Schéma utilisateur
│   └── Event.model.js      # Schéma événement
├── controllers/
│   ├── auth.controller.js  # Logique register/login
│   └── event.controller.js # Logique CRUD événements
├── routes/
│   ├── auth.routes.js      # Routes /api/auth
│   └── event.routes.js     # Routes /api/events
├── middlewares/
│   ├── auth.middleware.js        # Vérification token JWT
│   ├── logger.middleware.js      # Log des requêtes
│   └── errorHandler.middleware.js # Gestion centralisée des erreurs
└── tests/
    └── events.test.js      # Tests Jest + Supertest
```

---

## Routes disponibles

### Authentification

| Méthode | Route | Description | Auth requise |
|---|---|---|---|
| POST | `/api/auth/register` | Créer un compte | Non |
| POST | `/api/auth/login` | Se connecter, récupère un JWT | Non |

### Événements

| Méthode | Route | Description | Auth requise |
|---|---|---|---|
| GET | `/api/events` | Lister tous les événements | Non |
| GET | `/api/events?category=atelier` | Filtrer par catégorie | Non |
| GET | `/api/events?q=vue` | Recherche textuelle | Non |
| GET | `/api/events/:id` | Récupérer un événement par ID | Non |
| POST | `/api/events` | Créer un événement | **Oui (JWT)** |
| DELETE | `/api/events/:id` | Supprimer un événement | **Oui (JWT)** |

---

## Exemples de requêtes

### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Alice Dupont",
  "email": "alice@eemi.com",
  "password": "motdepasse123"
}
```

Réponse `201` :
```json
{
  "message": "Compte créé avec succès.",
  "user": { "id": "...", "name": "Alice Dupont", "email": "alice@eemi.com" }
}
```

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "alice@eemi.com",
  "password": "motdepasse123"
}
```

Réponse `200` :
```json
{
  "message": "Connexion réussie.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Créer un événement (protégé JWT)

```http
POST /api/events
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Atelier Vue.js",
  "description": "Introduction à Vue 3 et la Composition API",
  "date": "2026-09-15",
  "location": "EEMI Paris",
  "category": "atelier",
  "capacity": 25
}
```

Réponse `201` :
```json
{
  "_id": "...",
  "title": "Atelier Vue.js",
  "description": "Introduction à Vue 3 et la Composition API",
  "date": "2026-09-15T00:00:00.000Z",
  "location": "EEMI Paris",
  "category": "atelier",
  "capacity": 25,
  "createdAt": "2026-07-06T09:00:00.000Z",
  "updatedAt": "2026-07-06T09:00:00.000Z"
}
```

### Lister les événements avec filtre

```http
GET /api/events?category=atelier
GET /api/events?q=vue
```

---

## Codes HTTP utilisés

| Code | Signification |
|---|---|
| 200 | Succès |
| 201 | Ressource créée |
| 400 | Données invalides |
| 401 | Non authentifié (token manquant ou invalide) |
| 403 | Accès interdit (authentifié mais pas les droits) |
| 404 | Ressource introuvable |
| 500 | Erreur interne serveur |
