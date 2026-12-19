INSERT INTO livreurs (nom, date_entree, actif) VALUES
  ('Sami Ben Ali',   '2025-03-01', TRUE),   -- tout est conforme
  ('Amel Trabelsi',  '2026-01-10', TRUE),   -- taux de livraison bas
  ('Walid Mansour',  '2026-06-05', TRUE),   -- aucune tournée en décembre
  ('Ines Gharbi',    '2025-09-15', TRUE),   -- photos non conformes
  ('Karim Jlassi',   '2024-11-20', TRUE);   -- DNR élevés

INSERT INTO tournees (livreur_id, date_tournee, colis_prevus, colis_livres, dnr, photos_conformes) VALUES
  -- Sami : conforme
  (1, '2026-12-01', 50, 50, 0, 49),
  (1, '2026-12-02', 60, 60, 0, 58),
  (1, '2026-12-03', 55, 54, 1, 52),
  -- Amel : taux de livraison < 98 %
  (2, '2026-12-01', 40, 34, 0, 34),
  (2, '2026-12-02', 45, 40, 1, 39),
  (2, '2026-12-03', 50, 44, 0, 43),
  -- Ines : taux de photos < 95 %
  (4, '2026-12-01', 50, 50, 0, 44),
  (4, '2026-12-02', 48, 48, 0, 42),
  (4, '2026-12-03', 52, 52, 1, 46),
  -- Karim : au moins 2 DNR
  (5, '2026-12-01', 60, 60, 1, 59),
  (5, '2026-12-02', 58, 58, 2, 57),
  (5, '2026-12-03', 62, 62, 0, 60),
  -- Walid : seulement en novembre
  (3, '2026-11-10', 45, 45, 0, 44),
  (3, '2026-11-11', 50, 50, 0, 49);