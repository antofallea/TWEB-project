import React, { useState, useEffect } from 'react';
import type { Offerta } from '../types';
import { FormRichiesta } from './FormRichiesta';
import { FormSegnalazione } from './FormSegnalazione';

interface DettaglioOffertaModalProps {
  offerta: Offerta;
  currentUserId?: number;
  currentUserSaldo: number;
  onClose: () => void;
  onRichiestaInviata: () => void;
}

export const DettaglioOffertaModal: React.FC<DettaglioOffertaModalProps> = ({
  offerta,
  currentUserId,
  currentUserSaldo,
  onClose,
  onRichiestaInviata,
}) => {
  const [mode, setMode] = useState<'view' | 'richiesta' | 'segnalazione'>('view');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isOwner = currentUserId === offerta.offerenteId;

  // Keyboard accessibility: close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleRichiestaSuccess = () => {
    setSuccessMsg('Richiesta inviata con successo! Controlla la sezione "I Miei Scambi".');
    setMode('view');
    setTimeout(() => {
      onRichiestaInviata();
      onClose();
    }, 1500);
  };

  const handleSegnalazioneSuccess = () => {
    setSuccessMsg('Segnalazione inviata al moderatore.');
    setMode('view');
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <div>
            <span className="categoria-tag">{offerta.categoriaNome}</span>
            <h2 id="modal-title" className="modal-title">{offerta.titolo}</h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Chiudi">
            &times;
          </button>
        </div>

        <div className="modal-body">
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          {mode === 'view' && (
            <div className="dettaglio-view">
              <div className="dettaglio-meta-grid">
                <div className="meta-item">
                  <span className="meta-label">Offerente:</span>
                  <span className="meta-value">
                    👤 {offerta.offerenteNome} {isOwner && <em>(Sei tu)</em>}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Durata stimata:</span>
                  <span className="meta-value">⏱️ {offerta.oreStimate} ore</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Data pubblicazione:</span>
                  <span className="meta-value">
                    📅 {new Date(offerta.createdAt).toLocaleDateString('it-IT')}
                  </span>
                </div>
              </div>

              <div className="dettaglio-descrizione">
                <h4>Descrizione del servizio</h4>
                <p>{offerta.descrizione}</p>
              </div>

              <div className="modal-actions modal-footer-actions">
                {!isOwner && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setMode('richiesta')}
                  >
                    Richiedi questo servizio ({offerta.oreStimate}h)
                  </button>
                )}

                {!isOwner && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setMode('segnalazione')}
                  >
                    🚩 Segnala al moderatore
                  </button>
                )}

                <button type="button" className="btn btn-outline" onClick={onClose}>
                  Chiudi
                </button>
              </div>
            </div>
          )}

          {mode === 'richiesta' && (
            <FormRichiesta
              offerta={offerta}
              userSaldo={currentUserSaldo}
              onSuccess={handleRichiestaSuccess}
              onCancel={() => setMode('view')}
            />
          )}

          {mode === 'segnalazione' && (
            <FormSegnalazione
              offertaId={offerta.id}
              oggettoDescrizione={`l'offerta "${offerta.titolo}"`}
              onSuccess={handleSegnalazioneSuccess}
              onCancel={() => setMode('view')}
            />
          )}
        </div>
      </div>
    </div>
  );
};
