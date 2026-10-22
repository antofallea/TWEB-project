import React, { useState } from 'react';
import type { Categoria } from '../types';
import * as offerteApi from '../api/offerte';
import { GlowCard } from './GlowCard';

interface FormPubblicaOffertaProps {
  categorie: Categoria[];
  onSuccess: () => void;
}

/**
 * FormPubblicaOfferta:
 * Secondo form che genera una richiesta POST (creazione nuova offerta).
 * Consente a un membro di mettere a disposizione una competenza nella banca del tempo.
 */
export const FormPubblicaOfferta: React.FC<FormPubblicaOffertaProps> = ({
  categorie,
  onSuccess,
}) => {
  const [titolo, setTitolo] = useState('');
  const [descrizione, setDescrizione] = useState('');
  const [categoriaId, setCategoriaId] = useState<number>(categorie[0]?.id || 1);
  const [oreStimate, setOreStimate] = useState<number>(1.0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!titolo.trim()) {
      setError('Inserisci un titolo per il tuo servizio.');
      return;
    }

    if (oreStimate <= 0) {
      setError('Inserisci una durata stimata in ore valida (maggiore di 0).');
      return;
    }

    setLoading(true);
    try {
      await offerteApi.creaOfferta({
        titolo: titolo.trim(),
        descrizione: descrizione.trim(),
        categoriaId: Number(categoriaId),
        oreStimate,
      });

      setSuccess(true);
      setTitolo('');
      setDescrizione('');
      setOreStimate(1.0);
      onSuccess();
    } catch (err: any) {
      setError(err?.message || "Errore durante la pubblicazione dell'offerta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlowCard className="pubblica-offerta-card">
      <h3><span aria-hidden="true">📢</span> Offri una competenza alla comunità</h3>
      <p className="pubblica-subtitle">
        Condividi il tuo tempo e le tue capacità: per ogni ora offerta riceverai un'ora da spendere!
      </p>

      {success && (
        <div className="alert alert-success" role="status">
          Offerta pubblicata con successo! Ora è visibile a tutti gli iscritti.
        </div>
      )}

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <form onSubmit={handleSubmit} className="pubblica-offerta-form">
        <div className="form-group">
          <label htmlFor="titolo-offerta">Titolo del servizio offerto *</label>
          <input
            id="titolo-offerta"
            type="text"
            className="form-control"
            placeholder="Es. Lezioni di chitarra per principianti, Aiuto con la dichiarazione..."
            value={titolo}
            onChange={(e) => setTitolo(e.target.value)}
            maxLength={120}
            required
          />
          <span className="char-counter">{titolo.length}/120</span>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="categoria-offerta">Categoria *</label>
            <select
              id="categoria-offerta"
              className="form-control"
              value={categoriaId}
              onChange={(e) => setCategoriaId(Number(e.target.value))}
              required
            >
              {categorie.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="ore-offerta">Ore stimate a sessione *</label>
            <input
              id="ore-offerta"
              type="number"
              step="0.5"
              min="0.5"
              max="24"
              className="form-control"
              value={oreStimate}
              onChange={(e) => setOreStimate(parseFloat(e.target.value) || 0)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="descrizione-offerta">Descrizione dettagliata</label>
          <textarea
            id="descrizione-offerta"
            className="form-control"
            rows={4}
            placeholder="Spiega come si svolge l'attività, cosa è richiesto o la tua disponibilità..."
            value={descrizione}
            onChange={(e) => setDescrizione(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={loading} aria-busy={loading}>
          {loading ? 'Pubblicazione in corso...' : 'Pubblica la tua Offerta'}
        </button>
      </form>
    </GlowCard>
  );
};
