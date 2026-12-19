import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, QueryResultRow, types } from 'pg';

// Par défaut, pg convertit les DATE en objets JavaScript Date,
// ce qui provoque des décalages de fuseau horaire.
// On garde les dates sous forme de texte "2026-12-01".
types.setTypeParser(1082, (value: string) => value);

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;

  constructor(config: ConfigService) {
    this.pool = new Pool({
      host: config.get<string>('DB_HOST'),
      port: Number(config.get<string>('DB_PORT')),
      user: config.get<string>('DB_USER'),
      password: config.get<string>('DB_PASSWORD'),
      database: config.get<string>('DB_NAME'),
    });
  }

  async query<T extends QueryResultRow = any>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    const result = await this.pool.query<T>(sql, params);
    return result.rows;
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}