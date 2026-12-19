import { IsInt, Matches, Min } from 'class-validator';

export class CreateTourneeDto {
  @IsInt({ message: 'livreur_id doit être un entier' })
  livreur_id!: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'date_tournee doit être au format AAAA-MM-JJ',
  })
  date_tournee!: string;

  @IsInt({ message: 'colis_prevus doit être un entier' })
  @Min(0, { message: 'colis_prevus ne peut pas être négatif' })
  colis_prevus!: number;

  @IsInt({ message: 'colis_livres doit être un entier' })
  @Min(0, { message: 'colis_livres ne peut pas être négatif' })
  colis_livres!: number;

  @IsInt({ message: 'dnr doit être un entier' })
  @Min(0, { message: 'dnr ne peut pas être négatif' })
  dnr!: number;

  @IsInt({ message: 'photos_conformes doit être un entier' })
  @Min(0, { message: 'photos_conformes ne peut pas être négatif' })
  photos_conformes!: number;
}