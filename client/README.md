# Hospital Internship Management System (Frontend)

Frontend React (Vite + TypeScript + Tailwind) pour la gestion des stages hospitaliers.

## Prérequis

- Node.js v18+
- Backend démarré (par défaut `http://localhost:3000`)

## Installation

```bash
npm install
```

## Lancer en développement

```bash
npm run dev
```

L’application démarre sur `http://localhost:5173`.

## Build production

```bash
npm run build
npm run preview
```

## Authentification & rôles

L’application supporte 4 rôles:

- **STUDENT**
- **DOCTOR**
- **HOSPITAL**
- **ADMIN**

Après connexion, `/dashboard` redirige vers le tableau de bord correspondant au rôle.

### Comptes de test (si seedé côté DB)

```
admin@hospital.com / Admin123
doctor@hospital.com / Doctor123
student@hospital.com / Student123
hospital@hospital.com / Hospital123
```

## Navigation

La navigation est gérée par:

- `AppLayout` (Sidebar + Header)
- `ProtectedRoute` (JWT + contrôle de rôle)

Routes principales:

- `/student/*` (dashboard, stages, documents, candidatures, évaluations, profil)
- `/doctor/*` (dashboard, candidatures, évaluations)
- `/hospital/*` (dashboard, services, stages, candidatures)
- `/admin/*` (dashboard, utilisateurs, établissements, rapports)

## Configuration API

Le frontend appelle par défaut:

- `http://localhost:3000/api`

Si tu changes le port/host du backend, mets à jour `API_BASE_URL` dans `src/services/apiService.ts`.
