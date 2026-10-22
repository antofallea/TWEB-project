import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import type { Categoria } from '../types';
import * as offerteApi from '../api/offerte';
import { FormPubblicaOfferta } from '../components/FormPubblicaOfferta';
import { GlowCard } from '../components/GlowCard';
import { PageHero } from '../components/PageHero';
import { CountUp } from '../components/CountUp';
import { getInitials } from '../utils/ui';

const GUIDE_STEPS = [
  { title: 'Pubblica un servizio', text: 'Descrivi cosa sai fare e quanto tempo richiede.' },
  { title: 'Accetta le richieste', text: 'I vicini ti scrivono dalla sezione "I Miei Scambi".' },
  { title: 'Guadagna ore', text: 'A servizio confermato le ore arrivano sul tuo saldo.' },
  { title: 'Spendile nella comunità', text: 'Usa il saldo per ricevere aiuto da altri membri.' },
];

export const ProfiloPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [categorie, setCategorie] = useState<Categoria[]>([]);

  useEffect(() => {
    offerteApi.getCategorie().then(setCategorie).catch(console.error);
  }, []);

  if (!user) return null;

  return (
    <div className="page-container">
      <PageHero
        icon="👤"
        eyebrow="Il tuo spazio"
        title="Il Mio Profilo"
        lead="Gestisci il tuo account e pubblica nuove offerte di servizio."
      />

      <GlowCard className="profilo-header-card">
        <div className="profilo-avatar-big" aria-hidden="true">{getInitials(user.nomeCompleto)}</div>

        <div className="profilo-details">
          <h2>{user.nomeCompleto}</h2>
          <p className="username-text">@{user.username}</p>
          <div className="profilo-badges">
            <span className={`stato-badge stato-${user.attivo ? 'attivo' : 'sospeso'}`}>
              {user.attivo ? 'Account Attivo' : 'Account Sospeso'}
            </span>
            <span className="stato-badge stato-accettata">{user.ruolo}</span>
          </div>
        </div>

        <div className="profilo-saldo-box">
          <p className="saldo-title">🪙 Il tuo Saldo Ore</p>
          <div className="saldo-number">
            <CountUp value={user.saldoOre} />
            <span>h</span>
          </div>
          <p className="saldo-tip">Offri un servizio per accumulare ore da spendere nella comunità!</p>
        </div>
      </GlowCard>

      <div className="profilo-grid">
        <FormPubblicaOfferta categorie={categorie} onSuccess={refreshUser} />

        <aside className="guide-card" aria-labelledby="guide-title">
          <h3 id="guide-title">Come funziona</h3>
          <ol className="guide-steps">
            {GUIDE_STEPS.map((s) => (
              <li key={s.title}>
                <span className="step-num" aria-hidden="true" />
                <div>
                  <strong>{s.title}</strong>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="guide-note">⚖️ Regola d'oro: un'ora offerta vale sempre un'ora ricevuta.</p>
        </aside>
      </div>
    </div>
  );
};
