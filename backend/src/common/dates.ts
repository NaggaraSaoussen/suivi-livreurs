// Vrai si la chaîne "AAAA-MM-JJ" correspond à une vraie date du calendrier
export function estDateValide(valeur: string): boolean {
  const d = new Date(`${valeur}T00:00:00Z`);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valeur;
}