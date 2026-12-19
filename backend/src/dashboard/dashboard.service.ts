import { BadRequestException, Injectable } from '@nestjs/common';
import { estDateValide } from '../common/dates';
import { DatabaseService } from '../database/database.service';
import { DashboardQueryDto } from './dto/dashboard-query.dto';

// Seuils d'objectifs
const SEUILS = {
  tauxLivraisonMin: 98, // en %
  tauxPhotosMin: 95, // en %
  dnrMax: 2, // à partir de 2 DNR, le livreur est signalé
};

@Injectable()
export class DashboardService {
  constructor(private readonly db: DatabaseService) {}

  async getDashboard({ debut, fin }: DashboardQueryDto) {
    if (!estDateValide(debut) || !estDateValide(fin)) {
      throw new BadRequestException("Une des dates n'est pas valide.");
    }
    if (debut > fin) {
      throw new BadRequestException(
        'La date de début doit être antérieure à la date de fin.',
      );
    }

    const rows = await this.db.query(
      `SELECT
         l.id,
         l.nom,
         COUNT(DISTINCT t.date_tournee)::int           AS jours_travailles,
         COALESCE(SUM(t.colis_prevus), 0)::int         AS colis_prevus,
         COALESCE(SUM(t.colis_livres), 0)::int         AS colis_livres,
         COALESCE(SUM(t.dnr), 0)::int                  AS total_dnr,
         COALESCE(SUM(t.photos_conformes), 0)::int     AS photos_conformes,
         (100.0 * SUM(t.colis_livres)
                / NULLIF(SUM(t.colis_prevus), 0))::float8      AS taux_livraison,
         (100.0 * SUM(t.photos_conformes)
                / NULLIF(SUM(t.colis_livres), 0))::float8      AS taux_photos
       FROM livreurs l
       LEFT JOIN tournees t
              ON t.livreur_id = l.id
             AND t.date_tournee >= $1
             AND t.date_tournee <= $2
       GROUP BY l.id, l.nom, l.actif
       HAVING l.actif OR COUNT(t.id) > 0
       ORDER BY l.nom`,
      [debut, fin],
    );

    return rows.map((r) => this.evaluerObjectifs(r));
  }

  // Règle métier : un livreur est sous les objectifs si UNE condition est vraie
  private evaluerObjectifs(r: any) {
    const raisons: string[] = [];

    // Sans tournée sur la période, il n'y a rien à mesurer : pas d'alerte
    if (r.jours_travailles > 0) {
      if (r.taux_livraison !== null && r.taux_livraison < SEUILS.tauxLivraisonMin) {
        raisons.push(`Taux de livraison < ${SEUILS.tauxLivraisonMin} %`);
      }
      if (r.taux_photos !== null && r.taux_photos < SEUILS.tauxPhotosMin) {
        raisons.push(`Photos conformes < ${SEUILS.tauxPhotosMin} %`);
      }
      if (r.total_dnr >= SEUILS.dnrMax) {
        raisons.push(`${r.total_dnr} DNR (seuil : ${SEUILS.dnrMax})`);
      }
    }

    return { ...r, sous_objectifs: raisons.length > 0, raisons };
  }
}