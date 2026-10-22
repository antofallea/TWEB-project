import React, { useState } from 'react';
import type { Categoria } from '../types';
import * as offerteApi from '../api/offerte';
import { GlowCard } from './GlowCard';

interface GestioneCategorieProps {
  categorie: Categoria[];
  onRefresh: () => void;
}

export const GestioneCategorie: React.FC<GestioneCategorieProps> = ({ categorie, onRefresh }) => {
  const [nome, setNome] = useState('');
  const [descrizione, setDescrizione] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleCreaCategoria = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!nome.trim()) {
      setError('Inserisci il nome della categoria.');
      return;
    }

    setLoading(true);
    try {
      await offerteApi.creaCategoria({ nome: nome.trim(), descrizione: descrizione.trim() });
      setNome('');
      setDescrizione('');
      setSuccess('Categoria creata con successo!');
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Impossibile creare la categoria.');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminaCategoria = async (id: number) => {
    if (!window.confirm('Vuoi eliminare questa categoria? Non deve contenere offerte attive.')) {
      return;
    }

    setError(null);
    try {
      await offerteApi.eliminaCategoria(id);
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Impossibile eliminare la categoria (potrebbero esserci offerte collegate).');
    }
  };

  return (
    <div className="gestione-categorie">
      <GlowCard className="categorie-form-card">
        <h3><span aria-hidden="true">➕</span> Nuova Categoria di Servizio</h3>
        {success && <div className="alert alert-success" role="status">{success}</div>}
        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        <form onSubmit={handleCreaCategoria} className="categorie-form">
          <div className="form-group">
            <label htmlFor="cat-nome">Nome Categoria *</label>
            <input
              id="cat-nome"
              type="text"
              className="form-control"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Es. Assistenza Legale, Cucina..."
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="cat-desc">Descrizione</label>
            <input
              id="cat-desc"
              type="text"
              className="form-control"
              value={descrizione}
              onChange={(e) => setDescrizione(e.target.value)}
              placeholder="Breve descrizione delle attività comprese"
            />
          </div>

          <button type="submit" className="btn btn-secondary" disabled={loading} aria-busy={loading}>
            {loading ? 'Creazione in corso...' : 'Aggiungi Categoria'}
          </button>
        </form>
      </GlowCard>

      <GlowCard className="categorie-list-card">
        <h3><span aria-hidden="true">🏷️</span> Elenco Categorie Attive ({categorie.length})</h3>
        <div className="table-responsive-wrapper">
          <table className="table table--stack">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Descrizione</th>
                <th>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {categorie.map((c) => (
                <tr key={c.id}>
                  <td><span className="cat-id">{c.id}</span></td>
                  <td data-label="Nome"><strong>{c.nome}</strong></td>
                  <td data-label="Descrizione">{c.descrizione || '-'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm text-danger"
                      onClick={() => handleEliminaCategoria(c.id)}
                    >
                      🗑 Elimina
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlowCard>
    </div>
  );
};
