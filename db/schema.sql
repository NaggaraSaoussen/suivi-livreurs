CREATE TABLE livreurs (
    id          SERIAL PRIMARY KEY,
    nom         VARCHAR(100) NOT NULL,
    date_entree DATE NOT NULL,
    actif       BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE tournees (
    id               SERIAL PRIMARY KEY,
    livreur_id       INTEGER NOT NULL REFERENCES livreurs(id),
    date_tournee     DATE NOT NULL,
    colis_prevus     INTEGER NOT NULL CHECK (colis_prevus >= 0),
    colis_livres     INTEGER NOT NULL CHECK (colis_livres >= 0),
    dnr              INTEGER NOT NULL CHECK (dnr >= 0),
    photos_conformes INTEGER NOT NULL CHECK (photos_conformes >= 0),
    CONSTRAINT uq_livreur_jour UNIQUE (livreur_id, date_tournee),
    CONSTRAINT ck_livres_prevus CHECK (colis_livres <= colis_prevus),
    CONSTRAINT ck_dnr_livres CHECK (dnr <= colis_livres),
    CONSTRAINT ck_photos_livres CHECK (photos_conformes <= colis_livres)
);

CREATE INDEX idx_tournees_livreur_date ON tournees (livreur_id, date_tournee);