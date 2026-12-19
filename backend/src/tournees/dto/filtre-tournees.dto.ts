import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches } from 'class-validator';

const FORMAT_DATE = /^\d{4}-\d{2}-\d{2}$/;

export class FiltreTourneesDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'livreur_id doit être un entier' })
  livreur_id?: number;

  @IsOptional()
  @Matches(FORMAT_DATE, { message: 'debut doit être au format AAAA-MM-JJ' })
  debut?: string;

  @IsOptional()
  @Matches(FORMAT_DATE, { message: 'fin doit être au format AAAA-MM-JJ' })
  fin?: string;
}