Lien Projet Git: https://github.com/Quentin693/PartielNodejs


# EventHub EEMI — Frontend Vue.js

Interface web développée avec **Vue 3**, **Vite**, **Vue Router** et **Pinia**.

> **Mode utilisé : API Node.js réelle** (`http://localhost:3000`)
> Pour utiliser le mock JSON sans backend : `VITE_USE_MOCK=true` dans `.env`

---

## Installation et lancement

```bash
# 1. Aller dans le dossier frontend
cd frontend

# 2. Copier les variables d'environnement
cp .env.example .env

# 3. Installer les dépendances
npm install

# 4. Lancer le serveur de développement
npm run dev
# → http://localhost:5173
```

> Le backend doit tourner sur `http://localhost:3000`. Voir `../backend/README.md`.

```bash
# Build de production
npm run build

# Prévisualiser le build
npm run preview
```

---

## Structure du projet

```
frontend/
├── index.html
├── vite.config.js            # Config Vite + proxy /api → localhost:3000
├── .env.example              # Variables d'environnement
├── reponses.txt              # Réponses partie théorique
├── captures/                 # Captures d'écran desktop, tablette, mobile
└── src/
    ├── main.js               # Point d'entrée : Vue + Pinia + Router
    ├── App.vue               # Racine : Navbar + RouterView + ToastNotification
    ├── api/
    │   └── events.js         # Fetch API + fallback mock JSON intégré
    ├── stores/
    │   ├── events.store.js   # Pinia : événements, filtres, loading, error
    │   ├── auth.store.js     # Pinia : token JWT, utilisateur, login/logout
    │   └── toast.store.js    # Pinia : notifications toast globales
    ├── router/
    │   └── index.js          # Routes + navigation guards
    ├── components/
    │   ├── Navbar.vue          # Navigation sticky, avatar + dropdown, burger mobile
    │   ├── EventCard.vue       # Carte avec bande colorée par catégorie + animations
    │   ├── EventForm.vue       # Formulaire de création avec validation client
    │   ├── FilterBar.vue       # Filtres catégorie (v-model + emits)
    │   ├── BaseButton.vue      # Bouton générique avec <slot> et variants
    │   ├── BaseModal.vue       # Modal générique avec slots header/body/footer
    │   └── ToastNotification.vue # Notifications toast (Teleport + TransitionGroup)
    └── views/
        ├── HomeView.vue        # Dashboard : hero, stats, recherche, grille
        ├── EventDetailView.vue # Détail + modal partage
        ├── CreateEventView.vue # Création d'événement (auth requise)
        ├── LoginView.vue       # Page de connexion (split layout)
        └── RegisterView.vue    # Page d'inscription + force mot de passe
```

---

## Pages et routes

| Route | Page | Auth |
|---|---|---|
| `/` | Dashboard — liste, recherche, filtres | Non |
| `/events/:id` | Détail d'un événement + modal partage | Non |
| `/create` | Formulaire de création | **Oui (JWT)** |
| `/login` | Connexion | Invité seulement |
| `/register` | Inscription | Invité seulement |

> Les routes protégées redirigent vers `/login?redirect=...` si non connecté.
> `/login` et `/register` redirigent vers `/` si déjà connecté.

---

## Composants — couverture des exigences

| Exigence | Composant | Directive |
|---|---|---|
| Au moins 5 composants | Navbar, EventCard, EventForm, FilterBar, BaseButton, BaseModal, ToastNotification | — |
| `v-model` | SearchInput (HomeView), EventForm | `v-model` |
| `v-for` | Grille d'événements, options du select | `v-for` |
| `v-if` | États loading / erreur / vide | `v-if` / `v-else` |
| `@click` | Filtres, boutons, dropdown | `@click` |
| `props` | EventCard reçoit `event`, EventForm reçoit `loading`/`error` | `defineProps` |
| `emits` | FilterBar émet `update:modelValue`, EventForm émet `submit`/`cancel` | `defineEmits` |
| `slot` | BaseButton (contenu), BaseModal (header/body/footer) | `<slot>` |
| Pinia | `events.store`, `auth.store`, `toast.store` | `defineStore` |
| `computed` | `filteredEvents` (recherche + catégorie) | `computed()` |

---

## Contrat API commun avec le sujet Node.js

| Route | Méthode | Auth | Description |
|---|---|---|---|
| `/api/events` | GET | Non | Liste tous les événements |
| `/api/events?category=atelier` | GET | Non | Filtre par catégorie |
| `/api/events?q=vue` | GET | Non | Recherche textuelle |
| `/api/events/:id` | GET | Non | Détail d'un événement |
| `/api/events` | POST | JWT | Créer un événement |
| `/api/auth/login` | POST | Non | Connexion → token JWT |
| `/api/auth/register` | POST | Non | Inscription |

Format JSON des réponses :
```json
{
  "_id": "...",
  "title": "Atelier Vue",
  "description": "...",
  "date": "2026-09-15T00:00:00.000Z",
  "location": "EEMI Paris",
  "category": "atelier",
  "capacity": 30,
  "createdAt": "...",
  "updatedAt": "..."
}
```

---

## Variables d'environnement

| Variable | Description | Défaut |
|---|---|---|
| `VITE_API_URL` | URL du backend | `http://localhost:3000` |
| `VITE_USE_MOCK` | Utiliser les données mock locales | `false` |

---

## Captures d'écran

Les captures sont disponibles dans le dossier `captures/` :
- Desktop (≥ 1024px) — page d'accueil, détail, connexion, création
- Tablette (768px) — responsive
- Mobile (375px — iPhone) — burger menu, cards empilées

---

## Choix techniques

- **CSS natif** avec custom properties (`--color-primary`, etc.) — pas de framework CSS externe
- **Mock JSON intégré** dans `src/api/events.js` — 5 événements de démo si `VITE_USE_MOCK=true`
- **Proxy Vite** vers `localhost:3000` pour éviter les problèmes CORS en développement
- **localStorage** pour persister le token JWT entre les sessions
- **Teleport** pour les toasts et modals (montés directement sur `<body>`)
