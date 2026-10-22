import React, { useState } from 'react';
import type { Offerta } from '../types';
import * as scambiApi from '../api/scambi';

interface FormRichiestaProps {
  offerta: Offerta;
  userSaldo: number;
  onSuccess: () => void;
  onCancel: () => void;
}

/**
 * FormRichiesta:
 * Primo form con richiesta POST dell'applicazione.
 * Invia una richiesta di scambio ore verso un'offerta selezionata.
 */
export const FormRichiesta: React.FC<FormRichiestaProps> = ({
  offerta,
  userSaldo,
  onSuccess,
  onCancel,
}) => {
  const [oreRichieste, setOreRichieste] = useState<number>(offerta.oreStimate);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (oreRichieste <= 0) {
      setError('Inserisci un numero di ore maggiore di zero.');
      return;
    }

    if (oreRichieste > userSaldo) {
      setError(
        `Saldo insufficiente: hai a disposizione ${userSaldo.toFixed(1)}h, ma ne hai richieste ${oreRichieste.toFixed(1)}h.`
      );
      return;
    }

    setLoading(true);
    try {
      await scambiApi.creaRichiesta({
        offertaId: offerta.id,
        oreRichieste,
      });
      onSuccess();
    } catch (err: any) {
      setError(err?.message || "Errore durante l'invio della richiesta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-richiesta">
      <h4>Richiedi questo servizio</h4>
      <p className="form-info-text">
        Accorderai con <strong>{offerta.offerenteNome}</strong> lo svolgimento. Le ore verranno
        scalate dal tuo saldo solo quando confermerai il completamento effettivo del servizio.
      </p>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="form-group">
        <label htmlFor="ore-richieste">Ore richieste</label>
        <input
          id="ore-richieste"
          type="number"
          step="0.5"
          min="0.5"
          max={Math.max(0.5, userSaldo)}
          className="form-control"
          value={oreRichieste}
          onChange={(e) => setOreRichieste(parseFloat(e.target.value) || 0)}
          required
        />
        <small className="form-text">
          Il tuo saldo attuale: <strong>{userSaldo.toFixed(1)} ore</strong>
        </small>
      </div>

      <div className="saldo-preview" aria-live="polite">
        <div>
          <span>Saldo attuale</span>
          <strong>{userSaldo.toFixed(1)}h</strong>
        </div>
        <div>
          <span>Richieste</span>
          <strong>−{oreRichieste.toFixed(1)}h</strong>
        </div>
        <div className={userSaldo - oreRichieste < 0 ? 'is-negative' : 'is-after'}>
          <span>Dopo lo scambio</span>
          <strong>{(userSaldo - oreRichieste).toFixed(1)}h</strong>
        </div>
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={loading}>
          Annulla
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading} aria-busy={loading}>
          {loading ? 'Invio in corso...' : `Invia Richiesta (${oreRichieste}h)`}
        </button>
      </div>
    </form>
  );
};
