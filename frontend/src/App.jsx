import { NavLink, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/Toast.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ListeTournees from './pages/ListeTournees.jsx';
import NouvelleTournee from './pages/NouvelleTournee.jsx';

export default function App() {
  return (
    <ToastProvider>
      <header className="entete">
        <div className="entete-contenu">
          <h1>📦 Suivi des livreurs</h1>
          <nav>
            <NavLink to="/" end>Nouvelle tournée</NavLink>
            <NavLink to="/tournees">Liste des tournées</NavLink>
            <NavLink to="/dashboard">Tableau de bord</NavLink>
          </nav>
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<NouvelleTournee />} />
          <Route path="/tournees" element={<ListeTournees />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
    </ToastProvider>
  );
}