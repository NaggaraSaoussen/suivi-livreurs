import { useEffect, useState } from 'react';
import { getLivreurs, getTournees } from '../api.js';
import { formatDate } from '../dates.js';

export default function ListeTournees() {
  const [livreurs, setLivreurs] = useState([]);
  const [livreurId, setLivreurId] = useState('');
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [tournees, setTournees] = useState([]);
  const [erreurs, setErreurs] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    getLivreurs().then(setLivreurs).catch((e) => setErreurs(e.messages));
  }, []);

  // Recharge la liste à chaque changement de filtre
  useEffect(() => {
    setChargement(true);
    getTournees({ livreur_id: livreurId, debut, fin })
      .then((data) => {
        setTournees(data);
        setErreurs([]);
      })
      .catch((e) => {
        setTournees([]);
        setErreurs(e.messages);
      })
      .finally(() => setChargement(false));
  }, [livreurId, debut, fin]);

  const filtresActifs = livreurId || debut || fin;
  const reinitialiser = () => {
    setLivreurId('');
    setDebut('');
    setFin('');
  };

  return (
    <section>
      <h2>Liste des tournées</h2>
      <p className="sous-titre">Filtrez par livreur et par période.</p>

      <div className="carte filtres">
        <label>
          Livreur
          <select value={livreurId} onChange={(e) => setLivreurId(e.target.value)}>
            <option value="">Tous les livreurs</option>
            {livreurs.map((l) => (
              <option key={l.id} value={l.id}>{l.nom}</option>
            ))}
          </select>
        </label>
        <label>
          Du
          <input type="date" value={debut} onChange={(e) => setDebut(e.target.value)} />
        </label>
        <label>
          Au
          <input type="date" value={fin} onChange={(e) => setFin(e.target.value)} />
        </label>
        {filtresActifs && (
          <button type="button" className="secondaire" onClick={reinitialiser}>
            Réinitialiser
          </button>
        )}
      </div>

      {erreurs.length > 0 && (
        <ul className="erreurs">
          {erreurs.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}

      <p className="compteur">
        {chargement
          ? 'Chargement…'
          : `${tournees.length} tournée${tournees.length > 1 ? 's' : ''}`}
      </p>

      <div className="tableau-conteneur">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Livreur</th>
              <th className="num">Prévus</th>
              <th className="num">Livrés</th>
              <th className="num">DNR</th>
              <th className="num">Photos conformes</th>
            </tr>
          </thead>
          <tbody>
            {tournees.map((t) => (
              <tr key={t.id}>
                <td>{formatDate(t.date_tournee)}</td>
                <td>{t.livreur_nom}</td>
                <td className="num">{t.colis_prevus}</td>
                <td className="num">{t.colis_livres}</td>
                <td className="num">{t.dnr}</td>
                <td className="num">{t.photos_conformes}</td>
              </tr>
            ))}
            {!chargement && tournees.length === 0 && erreurs.length === 0 && (
              <tr>
                <td colSpan="6" className="vide">
                  Aucune tournée pour ces critères.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}