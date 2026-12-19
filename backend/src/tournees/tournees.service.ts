import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { estDateValide } from '../common/dates';
import { DatabaseService } from '../database/database.service';
import { CreateTourneeDto } from './dto/create-tournee.dto';
import { FiltreTourneesDto } from './dto/filtre-tournees.dto';

@Injectable()
export class TourneesService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(filtre: FiltreTourneesDto) {
    const { livreur_id, debut, fin } = filtre;

    if (debut && !estDateValide(debut)) {
      throw new BadRequestException("La date de début n'est pas valide.");
    }
    if (fin && !estDateValide(fin)) {
      throw new BadRequestException("La date de fin n'est pas valide.");
    }
    if (debut && fin && debut > fin) {
      throw new BadRequestException(
        'La date de début doit être antérieure à la date de fin.',
      );
    }

    return this.db.query(
      `SELECT t.id, t.livreur_id, l.nom AS livreur_nom, t.date_tournee,
              t.colis_prevus, t.colis_livres, t.dnr, t.photos_conformes
       FROM tournees t
       JOIN livreurs l ON l.id = t.livreur_id
       WHERE ($1::int  IS NULL OR t.livreur_id   = $1)
         AND ($2::date IS NULL OR t.date_tournee >= $2)
         AND ($3::date IS NULL OR t.date_tournee <= $3)
       ORDER BY t.date_tournee DESC, l.nom`,
      [livreur_id ?? null, debut ?? null, fin ?? null],
    );
  }

  async create(dto: CreateTourneeDto) {
    this.validerRegles(dto);
    await this.verifierLivreur(dto.livreur_id);

    try {
      const rows = await this.db.query(
        `INSERT INTO tournees
           (livreur_id, date_tournee, colis_prevus, colis_livres, dnr, photos_conformes)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          dto.livreur_id,
          dto.date_tournee,
          dto.colis_prevus,
          dto.colis_livres,
          dto.dnr,
          dto.photos_conformes,
        ],
      );
      return rows[0];
    } catch (err: any) {
      // 23505 = violation de la contrainte UNIQUE (livreur_id, date_tournee)
      if (err.code === '23505') {
        throw new ConflictException(
          'Une tournée existe déjà pour ce livreur à cette date.',
        );
      }
      throw err;
    }
  }

  // Règles métier : messages clairs avant même d'atteindre la base
  private validerRegles(dto: CreateTourneeDto) {
    const erreurs: string[] = [];

    if (!estDateValide(dto.date_tournee)) {
      erreurs.push("La date n'est pas valide.");
    }
    if (dto.colis_livres > dto.colis_prevus) {
      erreurs.push('Les colis livrés ne peuvent pas dépasser les colis prévus.');
    }
    if (dto.dnr > dto.colis_livres) {
      erreurs.push('Les DNR ne peuvent pas dépasser les colis livrés.');
    }
    if (dto.photos_conformes > dto.colis_livres) {
      erreurs.push(
        'Les photos conformes ne peuvent pas dépasser les colis livrés.',
      );
    }

    if (erreurs.length > 0) {
      throw new BadRequestException(erreurs);
    }
  }

  private async verifierLivreur(livreurId: number) {
    const rows = await this.db.query(
      'SELECT actif FROM livreurs WHERE id = $1',
      [livreurId],
    );
    if (rows.length === 0) {
      throw new BadRequestException("Ce livreur n'existe pas.");
    }
    if (!rows[0].actif) {
      throw new BadRequestException("Ce livreur n'est pas actif.");
    }
  }
}