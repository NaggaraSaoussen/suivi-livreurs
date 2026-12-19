// Date locale -> "AAAA-MM-JJ"
export function toIso(d) {
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const jour = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mois}-${jour}`;
}

export const aujourdhui = () => toIso(new Date());

// "2026-12-04" -> "04/12/2026" (sans passer par Date, donc sans décalage de fuseau)
export function formatDate(iso) {
  const [a, m, j] = iso.split('-');
  return `${j}/${m}/${a}`;
}