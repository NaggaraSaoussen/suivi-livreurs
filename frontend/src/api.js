const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

// Erreur qui transporte la liste des messages renvoyés par le backend
export class ApiError extends Error {
  constructor(messages) {
    super(messages.join('\n'));
    this.messages = messages;
  }
}

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError(['Impossible de joindre le serveur.']);
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = data?.message ?? 'Erreur serveur.';
    throw new ApiError(Array.isArray(message) ? message : [message]);
  }
  return data;
}

export const getLivreurs = () => request('/livreurs');

export const getTournees = ({ livreur_id, debut, fin }) => {
  const params = new URLSearchParams();
  if (livreur_id) params.set('livreur_id', livreur_id);
  if (debut) params.set('debut', debut);
  if (fin) params.set('fin', fin);
  return request(`/tournees?${params.toString()}`);
};

export const createTournee = (body) =>
  request('/tournees', { method: 'POST', body: JSON.stringify(body) });

export const getDashboard = ({ debut, fin }) => {
  const params = new URLSearchParams({ debut, fin });
  return request(`/dashboard?${params.toString()}`);
};