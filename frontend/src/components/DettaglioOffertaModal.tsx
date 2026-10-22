import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { Offerta } from '../types';
import { FormRichiesta } from './FormRichiesta';
import { FormSegnalazione } from './FormSegnalazione';
import { Avatar } from './Avatar';
import { formatDate, prefersReducedMotion } from '../utils/ui';

const CLOSE_ANIMATION_MS = 200;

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

  const [closing, setClosing] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const isOwner = currentUserId === offerta.offerenteId;

  // Play the exit animation before unmounting
  const requestClose = useCallback(() => {
    if (prefersReducedMotion()) {
      onClose();
      return;
    }
    setClosing(true);
    window.setTimeout(onClose, CLOSE_ANIMATION_MS);
  }, [onClose]);

  const requestCloseRef = useRef(requestClose);
  useEffect(() => {
    requestCloseRef.current = requestClose;
  }, [requestClose]);

  // Keyboard accessibility (Escape), initial focus and background scroll lock (mount only)
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    document.body.classList.add('scroll-locked');

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestCloseRef.current();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('scroll-locked');
      previouslyFocused?.focus();
    };
  }, []);

  const handleRichiestaSuccess = () => {
    setSuccessMsg('Richiesta inviata con successo! Controlla la sezione "I Miei Scambi".');
    setMode('view');
    setTimeout(() => {
      onRichiestaInviata();
      requestClose();
    }, 1500);
  };

  const handleSegnalazioneSuccess = () => {
    setSuccessMsg('Segnalazione inviata al moderatore.');
    setMode('view');
    setTimeout(requestClose, 1500);
  };

  return createPortal(
    <div className={`modal-backdrop${closing ? ' is-closing' : ''}`} onClick={requestClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <div>
            <span className="categoria-tag">{offerta.categoriaNome}</span>
            <h2 id="modal-title" className="modal-title">{offerta.titolo}</h2>
          </div>
          <button ref={closeBtnRef} type="button" className="modal-close-btn" onClick={requestClose} aria-label="Chiudi">
            &times;
          </button>
        </div>

        <div className="modal-body">
          {successMsg && <div className="alert alert-success" role="status">{successMsg}</div>}

          {mode === 'view' && (
            <div className="dettaglio-view">
              <div className="dettaglio-meta-grid">
                <div className="meta-item">
                  <span className="meta-label">Offerente</span>
                  <span className="meta-value flex items-center gap-2">
                    <Avatar name={offerta.offerenteNome} />
                    <span>{offerta.offerenteNome} {isOwner && <em>(Sei tu)</em>}</span>
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Durata stimata</span>
                  <span className="meta-value">⏱️ {offerta.oreStimate} ore</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Pubblicata il</span>
                  <span className="meta-value">
                    📅 {formatDate(offerta.createdAt)}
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
                    className="btn btn-ghost btn-sm btn-report"
                    onClick={() => setMode('segnalazione')}
                  >
                    🚩 Segnala al moderatore
                  </button>
                )}

                <button type="button" className="btn btn-outline" onClick={requestClose}>
                  Chiudi
                </button>

                {!isOwner && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setMode('richiesta')}
                  >
                    Richiedi questo servizio ({offerta.oreStimate}h)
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
