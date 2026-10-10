import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import type { Categoria } from '../types';
import * as offerteApi from '../api/offerte';
import { FormPubblicaOfferta } from '../components/FormPubblicaOfferta';
import { GlowCard } from '../components/GlowCard';

export const ProfiloPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [categorie, setCategorie] = useState<Categoria[]>([]);

  useEffect(() => {
    offerteApi.getCategorie().then(setCategorie).catch(console.error);
  }, []);

  if (!user) return null;

  return (
    <div className="page-container">
      <div className="page-hero animate-slide-up">
        <h1 className="page-title">Il Mio Profilo</h1>
        <p className="page-lead">Gestisci il tuo account e pubblica nuove offerte di servizio.</p>
      </div>

      {/* Profile header card */}
      <GlowCard className="profilo-header-card mb-4">
        <div className="profilo-avatar-big">👤</div>

        <div className="profilo-details">
          <h2>{user.nomeCompleto}</h2>
          <p className="username-text">@{user.username}</p>
          <span className={`stato-badge stato-${user.attivo ? 'attivo' : 'sospeso'}`}>
            {user.attivo ? '● Account Attivo' : '● Account Sospeso'}
          </span>
        </div>

        <div className="profilo-saldo-box">
          <p className="saldo-title">🪙 Il tuo Saldo Ore</p>
          <div className="saldo-number">
            {user.saldoOre.toFixed(1)}<span>h</span>
          </div>
          <p className="saldo-tip">
            Offri un servizio per accumulare ore da spendere nella comunità!
          </p>
        </div>
      </GlowCard>

      {/* Publish new offer */}
      <div className="profilo-actions-section animate-slide-up delay-200">
        <FormPubblicaOfferta
          categorie={categorie}
          onSuccess={() => {
            refreshUser();
          }}
        />
      </div>
    </div>
  );
};
