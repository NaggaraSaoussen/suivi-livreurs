import { Matches } from 'class-validator';

const FORMAT_DATE = /^\d{4}-\d{2}-\d{2}$/;

export class DashboardQueryDto {
  @Matches(FORMAT_DATE, { message: 'debut est obligatoire (AAAA-MM-JJ)' })
  debut!: string;

  @Matches(FORMAT_DATE, { message: 'fin est obligatoire (AAAA-MM-JJ)' })
  fin!: string;
}