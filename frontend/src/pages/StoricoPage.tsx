import React, { useState, useEffect } from 'react';
import type { Transazione } from '../types';
import * as scambiApi from '../api/scambi';

export const StoricoPage: React.FC = () => {
  const [storico, setStorico] = useState<Transazione[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    scambiApi
      .getStorico()
      .then(setStorico)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container storico-page">
      <div className="page-hero">
        <h1 className="page-title">Registro Transazioni Ore</h1>
        <p className="page-lead">
          Registro trasparente e immutabile di tutti i movimenti di ore sul tuo account.
        </p>
      </div>

      {loading ? (
        <div className="spinner-center"><div className="spinner"></div></div>
      ) : storico.length === 0 ? (
        <div className="empty-box">
          <p>Non ci sono ancora movimenti registrati.</p>
        </div>
      ) : (
        <div className="storico-card">
          <table className="table table-storico">
            <thead>
              <tr>
                <th>Data e Ora</th>
                <th>Descrizione</th>
                <th>Tipo</th>
                <th className="text-right">Variazione Ore</th>
              </tr>
            </thead>
            <tbody>
              {storico.map((t) => (
                <tr key={t.id}>
                  <td>{new Date(t.timestamp).toLocaleString('it-IT')}</td>
                  <td>{t.descrizione}</td>
                  <td>
                    <span className={`transazione-badge badge-${t.tipo.toLowerCase()}`}>
                      {t.tipo}
                    </span>
                  </td>
                  <td className={`text-right ore-col ${t.tipo === 'CREDITO' || t.tipo === 'BENVENUTO' ? 'text-success' : 'text-danger'}`}>
                    {t.tipo === 'CREDITO' || t.tipo === 'BENVENUTO' ? `+${t.ore.toFixed(1)}h` : `-${t.ore.toFixed(1)}h`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
