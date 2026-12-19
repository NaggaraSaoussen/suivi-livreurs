import { useEffect, useState } from 'react';
import { getDashboard } from '../api.js';
import { toIso } from '../dates.js';

const formater = (n) => (n === null ? '—' : `${n.toFixed(2).replace('.', ',')} %`);

// Raccourcis de période
function raccourcis() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const il7 = new Date(now);
  il7.setDate(now.getDate() - 6);
  return [
    { label: 'Ce mois', debut: toIso(new Date(y, m, 1)), fin: toIso(now) },
    { label: '7 derniers jours', debut: toIso(il7), fin: toIso(now) },
    { label: 'Mois dernier', debut: toIso(new Date(y, m - 1, 1)), fin: toIso(new Date(y, m, 0)) },
  ];
}

export default function Dashboard() {
  const periodes = raccourcis();
  const [debut, setDebut] = useState(periodes[0].debut);
  const [fin, setFin] = useState(periodes[0].fin);
  const [lignes, setLignes] = useState([]);
  const [erreurs, setErreurs] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (!debut || !fin) return;
    setChargement(true);
    getDashboard({ debut, fin })
      .then((data) => {
        setLignes(data);
        setErreurs([]);
      })
      .catch((e) => {
        setLignes([]);
        setErreurs(e.messages);
      })
      .finally(() => setChargement(false));
  }, [debut, fin]);

  // Chiffres de synthèse, calculés à partir de ce que renvoie le backend
  const actifs = lignes.filter((l) => l.jours_travailles > 0);
  const sousObjectifs = actifs.filter((l) => l.sous_objectifs);
  const conformes = actifs.length - sousObjectifs.length;
  const totalDnr = lignes.reduce((somme, l) => somme + l.total_dnr, 0);

  const badge = (l) => {
    if (l.jours_travailles === 0) {
      return <span className="badge badge-neutre">Aucune tournée</span>;
    }
    if (l.sous_objectifs) {
      return l.raisons.map((r) => (
        <span key={r} className="badge badge-rouge">{r}</span>
      ));
    }
    return <span className="badge badge-vert">Conforme</span>;
  };

  return (
    <section>
      <h2>Tableau de bord</h2>
      <p className="sous-titre">
        Objectifs : livraison ≥ 98 %, photos conformes ≥ 95 %, moins de 2 DNR.
      </p>

      <div className="carte filtres">
        <label>
          Du
          <input type="date" value={debut} onChange={(e) => setDebut(e.target.value)} />
        </label>
        <label>
          Au
          <input type="date" value={fin} onChange={(e) => setFin(e.target.value)} />
        </label>
        <div className="raccourcis">
          {periodes.map((p) => (
            <button
              key={p.label}
              type="button"
              className={`secondaire ${p.debut === debut && p.fin === fin ? 'actif' : ''}`}
              onClick={() => {
                setDebut(p.debut);
                setFin(p.fin);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {erreurs.length > 0 && (
        <ul className="erreurs">
          {erreurs.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}

      <div className="stats">
        <div className="stat">
          <span className="stat-valeur">{actifs.length}</span>
          <span className="stat-label">Livreurs actifs sur la période</span>
        </div>
        <div className="stat stat-vert">
          <span className="stat-valeur">{conformes}</span>
          <span className="stat-label">Conformes</span>
        </div>
        <div className="stat stat-rouge">
          <span className="stat-valeur">{sousObjectifs.length}</span>
          <span className="stat-label">Sous les objectifs</span>
        </div>
        <div className="stat">
          <span className="stat-valeur">{totalDnr}</span>
          <span className="stat-label">DNR au total</span>
        </div>
      </div>

      <div className="tableau-conteneur">
        <table>
          <thead>
            <tr>
              <th>Livreur</th>
              <th className="num">Jours travaillés</th>
              <th className="num">Taux de livraison</th>
              <th className="num">DNR</th>
              <th className="num">Photos conformes</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.id} className={l.sous_objectifs ? 'alerte' : ''}>
                <td><strong>{l.nom}</strong></td>
                <td className="num">{l.jours_travailles}</td>
                <td className="num">{formater(l.taux_livraison)}</td>
                <td className="num">{l.total_dnr}</td>
                <td className="num">{formater(l.taux_photos)}</td>
                <td className="statut">{badge(l)}</td>
              </tr>
            ))}
            {chargement && (
              <tr><td colSpan="6" className="vide">Chargement…</td></tr>
            )}
            {!chargement && lignes.length === 0 && erreurs.length === 0 && (
              <tr><td colSpan="6" className="vide">Aucune donnée.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}