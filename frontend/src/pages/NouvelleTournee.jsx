import { useEffect, useState } from 'react';
import { createTournee, getLivreurs } from '../api.js';
import { useToast } from '../components/Toast.jsx';
import { aujourdhui } from '../dates.js';

const CHAMPS_VIDES = {
  colis_prevus: '',
  colis_livres: '',
  dnr: '',
  photos_conformes: '',
};

export default function NouvelleTournee() {
  const notify = useToast();
  const [livreurs, setLivreurs] = useState([]);
  const [livreurId, setLivreurId] = useState('');
  const [date, setDate] = useState(aujourdhui());
  const [valeurs, setValeurs] = useState(CHAMPS_VIDES);
  const [erreurs, setErreurs] = useState([]);
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    getLivreurs()
      .then((data) => setLivreurs(data.filter((l) => l.actif)))
      .catch((e) => setErreurs(e.messages));
  }, []);

  const changer = (champ) => (e) => {
    setValeurs({ ...valeurs, [champ]: e.target.value });
    setErreurs([]);
  };

  // Aide à la saisie uniquement : le backend reste la référence pour les règles
  const prevus = Number(valeurs.colis_prevus);
  const livres = Number(valeurs.colis_livres);
  const alertes = [];
  if (valeurs.colis_livres !== '' && valeurs.colis_prevus !== '' && livres > prevus) {
    alertes.push('Les colis livrés dépassent les colis prévus.');
  }
  if (valeurs.dnr !== '' && valeurs.colis_livres !== '' && Number(valeurs.dnr) > livres) {
    alertes.push('Les DNR dépassent les colis livrés.');
  }
  if (valeurs.photos_conformes !== '' && valeurs.colis_livres !== '' && Number(valeurs.photos_conformes) > livres) {
    alertes.push('Les photos conformes dépassent les colis livrés.');
  }

  const soumettre = async (e) => {
    e.preventDefault();
    setErreurs([]);
    setEnvoi(true);

    try {
      await createTournee({
        livreur_id: Number(livreurId),
        date_tournee: date,
        colis_prevus: prevus,
        colis_livres: livres,
        dnr: Number(valeurs.dnr),
        photos_conformes: Number(valeurs.photos_conformes),
      });
      const nom = livreurs.find((l) => String(l.id) === livreurId)?.nom;
      notify('success', `Tournée enregistrée pour ${nom}.`);
      setValeurs(CHAMPS_VIDES); // on garde le livreur et la date
    } catch (err) {
      setErreurs(err.messages);
      notify('error', 'Tournée refusée.');
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <section>
      <h2>Nouvelle tournée</h2>
      <p className="sous-titre">Saisissez les résultats de la journée d'un livreur.</p>

      <form className="carte formulaire" onSubmit={soumettre}>
        <label className="pleine-largeur">
          Livreur
          <select value={livreurId} onChange={(e) => setLivreurId(e.target.value)} required>
            <option value="">-- Choisir un livreur --</option>
            {livreurs.map((l) => (
              <option key={l.id} value={l.id}>{l.nom}</option>
            ))}
          </select>
        </label>

        <label className="pleine-largeur">
          Date de la tournée
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>

        <label>
          Colis prévus
          <input type="number" min="0" step="1" value={valeurs.colis_prevus}
                 onChange={changer('colis_prevus')} required />
        </label>

        <label>
          Colis livrés
          <input type="number" min="0" step="1" value={valeurs.colis_livres}
                 onChange={changer('colis_livres')} required />
        </label>

        <label>
          DNR
          <input type="number" min="0" step="1" value={valeurs.dnr}
                 onChange={changer('dnr')} required />
        </label>

        <label>
          Photos conformes
          <input type="number" min="0" step="1" value={valeurs.photos_conformes}
                 onChange={changer('photos_conformes')} required />
        </label>

        {alertes.length > 0 && (
          <ul className="alerte-info pleine-largeur">
            {alertes.map((a) => <li key={a}>{a}</li>)}
          </ul>
        )}

        {erreurs.length > 0 && (
          <ul className="erreurs pleine-largeur">
            {erreurs.map((m) => <li key={m}>{m}</li>)}
          </ul>
        )}

        <button className="pleine-largeur" type="submit" disabled={envoi}>
          {envoi ? 'Enregistrement…' : 'Enregistrer la tournée'}
        </button>
      </form>
    </section>
  );
}