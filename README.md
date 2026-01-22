# 🏥 Application de Gestion des Stages Hospitaliers

Application complète de gestion des stages hospitaliers pour étudiants en médecine, développée avec Node.js/TypeScript (backend) et React/TypeScript (frontend).

## 📋 Table des Matières

- [État Actuel](#état-actuel)
- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Démarrage Rapide](#démarrage-rapide)
- [Comptes de Test](#comptes-de-test)
- [API Endpoints](#api-endpoints)
- [Structure du Projet](#structure-du-projet)
- [Déploiement](#déploiement)

---

## ✅ État Actuel

**Application 100% Fonctionnelle** - Tous les rôles et fonctionnalités implémentés

### Backend ✅
- **100% complet** - Tous les endpoints API fonctionnels
- Authentification JWT avec gestion des rôles
- CRUD complet pour toutes les entités
- Upload de fichiers et exports PDF/Excel
- Validation et gestion d'erreurs

### Frontend ✅  
- **100% complet** - Toutes les pages implémentées
- Interface moderne avec Tailwind CSS
- Navigation par rôle avec sidebar
- Pages responsive et interactives
- Gestion d'état centralisée

---

## 🎯 Fonctionnalités

### 🎓 Étudiant
- ✅ Gestion du profil complet
- ✅ Upload de documents (CV, attestations, etc.)
- ✅ Consultation des annonces de stages
- ✅ Postulation aux stages
- ✅ Suivi des candidatures
- ✅ Consultation des évaluations

### 👨‍⚕️ Médecin / Chef de Service
- ✅ Dashboard avec statistiques des candidatures
- ✅ Consultation des candidatures reçues
- ✅ Acceptation/rejet des candidatures
- ✅ Création et gestion des évaluations
- ✅ Consultation du profil

### 🏥 Hôpital / Établissement
- ✅ Dashboard statistique
- ✅ Publication et gestion des annonces de stages
- ✅ Gestion des services hospitaliers
- ✅ Consultation des candidatures
- ✅ Gestion du profil établissement

### 👨‍💼 Doyen / Administration
- ✅ Dashboard global avec statistiques
- ✅ Création/gestion des comptes utilisateurs
- ✅ Activation/désactivation des comptes
- ✅ Export de rapports (Excel/PDF)
- ✅ Gestion des établissements

---

## 🏗️ Architecture

### Stack Technique
- **Backend**: Node.js, Express, TypeScript, TypeORM, PostgreSQL
- **Frontend**: React 19, TypeScript, Tailwind CSS, React Router 7
- **Authentification**: JWT avec Role-Based Access Control (RBAC)
- **Base de données**: PostgreSQL avec migrations TypeORM
- **Upload**: Multer pour les fichiers
- **Exports**: PDFKit (PDF) et ExcelJS (Excel)

### Structure
```
hospital/
├── backend/                 # API Node.js/TypeScript
│   ├── src/
│   │   ├── controllers/    # 9 contrôleurs
│   │   ├── routes/         # 9 routes
│   │   ├── services/       # 9 services
│   │   ├── entities/       # 8 modèles
│   │   ├── middlewares/    # Auth, erreurs, upload
│   │   └── dtos/          # Validations
│   └── uploads/           # Fichiers uploadés
│
└── client/                 # Frontend React/TypeScript
    ├── src/
    │   ├── pages/         # Pages par rôle (15+)
    │   ├── components/    # Composants réutilisables
    │   ├── contexts/      # AuthContext
    │   ├── services/      # API service (40+ méthodes)
    │   ├── layouts/       # Layout principal
    │   └── types/         # Types TypeScript
    └── public/            # Assets statiques
```

---

## 🚀 Démarrage Rapide

### Prérequis
- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

### Installation

1. **Cloner le projet**
```bash
git clone <repository-url>
cd hospital
```

2. **Backend**
```bash
cd backend
npm install
```

3. **Frontend**
```bash
cd ../client
npm install
```

4. **Base de données**
```bash
# Configurer les variables d'environnement
cd backend
cp .env.example .env
# Éditer .env avec vos credentials PostgreSQL
```

### Démarrage

1. **Démarrer le backend**
```bash
cd backend
npm run dev
# Backend disponible sur http://localhost:3000
```

2. **Démarrer le frontend**
```bash
cd client
npm run dev
# Frontend disponible sur http://localhost:5173
```

---

## 🔑 Comptes de Test

Utilisez ces comptes pour tester l'application:

### Admin
```
Email: admin@hospital.com
Password: Admin123
```

### Médecin
```
Email: doctor@hospital.com  
Password: Doctor123
```

### Étudiant
```
Email: student@hospital.com
Password: Student123
```

### Hôpital
```
Email: hospital@hospital.com
Password: Hospital123
```

---

## 📡 API Endpoints

### Base URL
```
http://localhost:3000/api
```

### Authentification
```
POST /auth/login          # Connexion
POST /auth/register       # Inscription
```

### Étudiant
```
GET  /student/dashboard    # Dashboard étudiant
GET  /student/profile      # Profil étudiant
PUT  /student/profile      # Modifier profil
GET  /student/documents    # Documents
POST /student/documents    # Upload documents
GET  /student/applications # Candidatures
POST /student/applications # Postuler
GET  /student/evaluations  # Évaluations
```

### Médecin
```
GET  /doctor/dashboard     # Dashboard médecin
GET  /doctor/applications  # Candidatures reçues
POST /doctor/applications/:id/accept   # Accepter
POST /doctor/applications/:id/reject   # Refuser
GET  /doctor/evaluations   # Évaluations données
POST /doctor/evaluations   # Créer évaluation
```

### Hôpital
```
GET  /hospital/dashboard   # Dashboard hôpital
GET  /hospital/internships # Annonces
POST /hospital/internships # Créer annonce
GET  /hospital/services    # Services
POST /hospital/services    # Créer service
```

### Administration
```
GET  /admin/dashboard      # Dashboard admin
GET  /admin/users          # Liste utilisateurs
POST /admin/users/student  # Créer étudiant
POST /admin/users/doctor   # Créer médecin
POST /admin/users/hospital # Créer hôpital
```

---

## 📊 Pages de l'Application

### Étudiant (5 pages)
- Dashboard : statistiques et activité récente
- Internships : consultation des annonces disponibles
- Applications : suivi des candidatures
- Documents : upload et gestion des fichiers
- Evaluations : consultation des évaluations reçues
- Profile : gestion du profil personnel

### Médecin (3 pages)
- Dashboard : statistiques des candidatures
- Applications : gestion des candidatures (accepter/rejeter)
- Evaluations : création et gestion des évaluations

### Hôpital (4 pages)
- Dashboard : statistiques de l'établissement
- Internships : publication et gestion des annonces
- Services : gestion des services hospitaliers
- Applications : consultation des candidatures

### Administration (4 pages)
- Dashboard : vue globale et statistiques
- Users : gestion complète des comptes
- Establishments : gestion des établissements
- Reports : exports et rapports

---

## 🎨 Interface Utilisateur

### Design
- **Moderne** : Interface épurée avec Tailwind CSS
- **Responsive** : Adaptée mobile et desktop
- **Intuitive** : Navigation par rôle avec sidebar
- **Accessible** : Bonnes pratiques d'accessibilité

### Composants
- Layout principal avec header/sidebar
- Cards statistiques avec icônes Lucide
- Tableaux de données interactifs
- Formulaires avec validation
- Modales et confirmations
- Indicateurs de chargement

---

## 🔐 Sécurité

### Authentification
- **JWT** : Tokens sécurisés avec expiration
- **RBAC** : Contrôle d'accès par rôle
- **Hashing** : Mots de passe bcrypt
- **CORS** : Configuration sécurisée

### Validation
- **DTOs** : Validation des entrées avec class-validator
- **Sanitization** : Protection contre injections
- **Rate Limiting** : Limitation des requêtes
- **Error Handling** : Gestion centralisée des erreurs

---

## 📦 Déploiement

### Production
```bash
# Backend
cd backend
npm run build
npm start

# Frontend  
cd client
npm run build
# Servir le dossier dist/
```

### Docker (recommandé)
```bash
# Build images
docker-compose build

# Lancer services
docker-compose up -d
```

### Variables d'Environnement
```env
# Backend
DATABASE_URL=postgresql://user:pass@localhost:5432/hospital_db
JWT_SECRET=your-secret-key
PORT=3000

# Frontend
VITE_API_URL=http://localhost:3000/api
```

---

## 🧪 Tests

### Backend Tests
```bash
cd backend
npm test                    # Tests unitaires
npm run test:e2e           # Tests end-to-end
```

### Frontend Tests
```bash
cd client
npm test                   # Tests composants
npm run test:e2e          # Tests Cypress
```

---

## 📈 Monitoring

### Logs
- **Winston** : Logging structuré
- **Request Logger** : Traçabilité des requêtes
- **Error Tracking** : Capture des erreurs

### Performance
- **TypeORM Query Cache** : Cache des requêtes
- **Static Files** : Servir avec CDN
- **Compression** : Gzip activé

---

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature
3. Commit les changements
4. Push vers la branche
5. Créer une Pull Request

---

## 📝 Licence

Ce projet est sous licence ISC.

---

## 📞 Support

Pour toute question ou problème :
- Créer une issue sur GitHub
- Contacter l'équipe de développement

---

**Dernière mise à jour** : 21 Janvier 2026  
**Version** : 1.0.0  
**Statut** : ✅ Production Ready
