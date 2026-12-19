## Base de données
Prérequis : PostgreSQL 14+ installé.

1. Créer une base nommée `livreurs` (pgAdmin ou `psql`).
2. Exécuter `db/schema.sql` pour créer les tables.
3. Exécuter `db/seed.sql` pour charger les données de test.
4. Copier `backend/.env.example` vers `backend/.env` et renseigner vos identifiants.