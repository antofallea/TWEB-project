import React, { useState } from 'react';
import type { Segnalazione } from '../types';
import * as moderazioneApi from '../api/moderazione';
import { GlowCard } from './GlowCard';
import { formatDate } from '../utils/ui';

interface CardSegnalazioneProps {
  segnalazione: Segnalazione;
  onRefresh: () => void;
}

export const CardSegnalazione: React.FC<CardSegnalazioneProps> = ({ segnalazione, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleArchivia = async () => {
    setLoading(true);
    setError(null);
    try {
      await moderazioneApi.archiviaSegnalazione(segnalazione.id);
      onRefresh();
    } catch (err: any) {
      setError(err?.message || "Impossibile archiviare la segnalazione.");
    } finally {
      setLoading(false);
    }
  };

  const handleSospendi = async () => {
    if (!segnalazione.utenteOggettoId) return;
    const confirmed = window.confirm('Sei sicuro di voler sospendere questo utente?');
    if (!confirmed) return;

    setLoading(true);
    setError(null);
    try {
      await moderazioneApi.sospendiUtente(Number(segnalazione.utenteOggettoId));
      await moderazioneApi.archiviaSegnalazione(segnalazione.id);
      onRefresh();
    } catch (err: any) {
      setError(err?.message || "Impossibile sospendere l'utente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlowCard className={`segnalazione-card segnalazione-${segnalazione.stato.toLowerCase()}`}>
      <div className="segnalazione-header">
        <div>
          <span className="segnalazione-id">Segnalazione #{segnalazione.id}</span>
          <span className={`stato-badge stato-${segnalazione.stato.toLowerCase()}`}>
            {segnalazione.stato}
          </span>
        </div>
        <span className="data-text">{formatDate(segnalazione.createdAt)}</span>
      </div>

      <div className="segnalazione-body">
        <p className="segnalazione-motivo">
          <span className="visually-hidden">Motivo: </span>
          {segnalazione.motivo}
        </p>

        <div className="segnalazione-meta">
          <span className="meta-chip">Inviata da: <strong>{segnalazione.segnalanteNome}</strong></span>
          {segnalazione.offertaId && (
            <span className="meta-chip">Offerta: <strong>#{segnalazione.offertaId}</strong></span>
          )}
          {segnalazione.utenteOggettoId && (
            <span className="meta-chip">Utente segnalato: <strong>#{segnalazione.utenteOggettoId}</strong></span>
          )}
        </div>

        {error && <div className="alert alert-danger mt-3" role="alert">{error}</div>}
      </div>

      {segnalazione.stato === 'APERTA' && (
        <div className="segnalazione-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={loading}
            aria-busy={loading}
            onClick={handleArchivia}
          >
            Archivia senza provvedimenti
          </button>

          {segnalazione.utenteOggettoId && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={loading}
              onClick={handleSospendi}
            >
              Sospendi utente
            </button>
          )}
        </div>
      )}
    </GlowCard>
  );
};
