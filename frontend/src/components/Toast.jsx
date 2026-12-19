import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(() => {});

// Hook : const notify = useToast(); notify('success', 'Message');
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const fermer = useCallback(
    (id) => setToasts((liste) => liste.filter((t) => t.id !== id)),
    [],
  );

  const notify = useCallback(
    (type, message) => {
      const id = Date.now() + Math.random();
      setToasts((liste) => [...liste, { id, type, message }]);
      setTimeout(() => fermer(id), 4000); // disparaît après 4 secondes
    },
    [fermer],
  );

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span className="toast-icone">{t.type === 'success' ? '✓' : '!'}</span>
            <span>{t.message}</span>
            <button className="toast-fermer" onClick={() => fermer(t.id)} aria-label="Fermer">
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}