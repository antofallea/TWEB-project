import React, { useState } from 'react';
import * as moderazioneApi from '../api/moderazione';

interface FormSegnalazioneProps {
  offertaId?: number;
  utenteOggettoId?: number;
  oggettoDescrizione: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const FormSegnalazione: React.FC<FormSegnalazioneProps> = ({
  offertaId,
  utenteOggettoId,
  oggettoDescrizione,
  onSuccess,
  onCancel,
}) => {
  const [motivo, setMotivo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!motivo.trim()) {
      setError('Inserisci il motivo della segnalazione.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await moderazioneApi.creaSegnalazione({
        motivo: motivo.trim(),
        offertaId,
        utenteOggettoId,
      });
      onSuccess();
    } catch (err: any) {
      setError(err?.message || "Errore durante l'invio della segnalazione.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-segnalazione">
      <h4>🚩 Segnala {oggettoDescrizione}</h4>
      <p className="form-info-text">
        La segnalazione verrà esaminata con cura da un moderatore della comunità.
      </p>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="form-group">
        <label htmlFor="motivo-segnalazione">Motivo della segnalazione</label>
        <textarea
          id="motivo-segnalazione"
          className="form-control"
          rows={3}
          placeholder="Descrivi cosa ritieni non appropriato o contrario alle regole della banca del tempo..."
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          required
        />
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={loading}>
          Annulla
        </button>
        <button type="submit" className="btn btn-danger" disabled={loading} aria-busy={loading}>
          {loading ? 'Invio in corso...' : 'Invia Segnalazione'}
        </button>
      </div>
    </form>
  );
};
