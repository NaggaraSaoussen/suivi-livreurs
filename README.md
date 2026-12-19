# Suivi de la performance des livreurs

Application de suivi des tournées de livraison (dernier kilomètre) : saisie des résultats d'une tournée, liste filtrable, tableau de bord par livreur et mise en évidence des livreurs sous les objectifs.

**Stack** : NestJS (backend), React + Vite (frontend), PostgreSQL.

## Prérequis

- Node.js 18 ou plus
- PostgreSQL 14 ou plus (pgAdmin ou `psql`)

## Installation

### 1. Récupérer le projet

```bash
git clone https://github.com/NaggaraSaoussen/suivi-livreurs.git
cd suivi-livreurs
```

### 2. Base de données

Le script de création des tables est dans **`db/schema.sql`**. Les données de test sont dans `db/seed.sql`.

1. Créer une base nommée `livreurs` (avec pgAdmin, ou `psql -U postgres -c "CREATE DATABASE livreurs;"`).
2. Exécuter `db/schema.sql` dans cette base : création des tables.
3. Exécuter `db/seed.sql` dans cette base : données de test (5 livreurs, 14 tournées).

Avec `psql` :

```bash
psql -U postgres -d livreurs -f db/schema.sql
psql -U postgres -d livreurs -f db/seed.sql
```

Avec pgAdmin : clic droit sur la base `livreurs`, *Query Tool*, ouvrir le fichier, puis F5.

### 3. Backend (http://localhost:3000)

```bash
cd backend
cp .env.example .env      # Windows : copy .env.example .env
```

Ouvrir `backend/.env` et renseigner `DB_USER` et `DB_PASSWORD` (identifiants PostgreSQL), puis :

```bash
npm install
npm run start:dev
```

### 4. Frontend (http://localhost:5173)

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev
```

Ouvrir http://localhost:5173.

## Fonctionnalités

| Page | Contenu |
|---|---|
| **Nouvelle tournée** (`/`) | Saisie : livreur, date, colis prévus, colis livrés, DNR, photos conformes. Validations avec messages clairs. |
| **Liste des tournées** (`/tournees`) | Liste filtrable par livreur et par période. |
| **Tableau de bord** (`/dashboard`) | Par livreur, sur une période : jours travaillés, taux de livraison, DNR, taux de photos conformes. |
| **Objectifs** (dans le tableau de bord) | Ligne en rouge, avec la raison, si taux de livraison < 98 %, taux de photos conformes < 95 % ou au moins 2 DNR. |

**Pour tester rapidement** : sur le tableau de bord, choisir la période du 2026-12-01 au 2026-12-03. On voit un livreur conforme, trois livreurs sous les objectifs (un par type de seuil) et un livreur sans tournée.

## API

| Route | Rôle |
|---|---|
| `GET /livreurs` | Liste des livreurs |
| `GET /tournees?livreur_id=&debut=&fin=` | Liste des tournées (filtres optionnels) |
| `POST /tournees` | Saisie d'une tournée |
| `GET /dashboard?debut=&fin=` | Indicateurs par livreur sur la période |

## Choix et règles métier

- **Taux pondérés** : taux de livraison = total livrés ÷ total prévus. Taux de photos conformes = total photos conformes ÷ total livrés. Ce ne sont pas des moyennes de taux journaliers, qui donneraient le même poids à une petite et à une grande tournée.
- **Seuils comparés sur les valeurs non arrondies** : un taux de 97,996 % reste signalé. L'arrondi se fait uniquement à l'affichage.
- **DNR cumulés** sur la période choisie.
- **Livreur sans tournée sur la période** : affiché avec 0 jour travaillé, sans alerte (aucune performance à mesurer).
- **Livreur inactif** : affiché seulement s'il a travaillé sur la période.
- **Une tournée par livreur et par jour** : contrainte `UNIQUE (livreur_id, date_tournee)`.
- **Validation à trois niveaux** : format des données (DTO), règles métier avec messages clairs (service), contraintes `CHECK` et `UNIQUE` dans la base.
- **Requêtes SQL paramétrées** : pas d'injection SQL possible.
- **Seuils centralisés** dans une constante de `backend/src/dashboard/dashboard.service.ts` ; le frontend affiche le résultat sans recalculer les règles.

## Structure du dépôt

```
suivi-livreurs/
├── backend/    API NestJS
├── frontend/   Application React
├── db/         schema.sql (création des tables) et seed.sql (données de test)
└── README.md
```

## Dépannage

- `password authentication failed` : vérifier `DB_USER` et `DB_PASSWORD` dans `backend/.env`.
- `database "livreurs" does not exist` : créer la base (étape 2).
- Listes vides dans le frontend : vérifier que le backend tourne sur le port 3000.