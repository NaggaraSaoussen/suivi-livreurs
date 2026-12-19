import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class LivreursService {
  constructor(private readonly db: DatabaseService) {}

  findAll() {
    return this.db.query(
      'SELECT id, nom, date_entree, actif FROM livreurs ORDER BY nom',
    );
  }
}