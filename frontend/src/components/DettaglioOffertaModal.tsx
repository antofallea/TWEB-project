import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { Offerta } from '../types';
import { FormRichiesta } from './FormRichiesta';
import { FormSegnalazione } from './FormSegnalazione';
import { Avatar } from './Avatar';
import { formatDate } from '../utils/ui';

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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleRichiestaSuccess = () => {
    setSuccessMsg('Richiesta inviata con successo.');
    setMode('view');
    setTimeout(() => {
      onRichiestaInviata();
      onClose();
    }, 1200);
  };

  const handleSegnalazioneSuccess = () => {
    setSuccessMsg('Segnalazione inviata al moderatore.');
    setMode('view');
    setTimeout(onClose, 1200);
  };

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div>
            <span className="categoria-tag">{offerta.categoriaNome}</span>
            <h2 className="modal-title">{offerta.titolo}</h2>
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
                    <Avatar name={offerta.offerenteNome} />
                    <span> {offerta.offerenteNome} {isOwner && <em>(Tu)</em>}</span>
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Durata stimata:</span>
                  <span className="meta-value">{offerta.oreStimate} ore</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Data pubblicazione:</span>
                  <span className="meta-value">{formatDate(offerta.createdAt)}</span>
                </div>
              </div>

              <div className="dettaglio-descrizione">
                <h4>Descrizione del servizio</h4>
                <p>{offerta.descrizione || 'Nessuna descrizione specificata.'}</p>
              </div>

              <div className="modal-actions">
                {!isOwner && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm btn-report"
                    onClick={() => setMode('segnalazione')}
                  >
                    Segnala al moderatore
                  </button>
                )}

                <button type="button" className="btn btn-outline" onClick={onClose}>
                  Chiudi
                </button>

                {!isOwner && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setMode('richiesta')}
                  >
                    Richiedi questo servizio ({offerta.oreStimate} ore)
                  </button>
                )}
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
    </div>,
    document.body
  );
};
