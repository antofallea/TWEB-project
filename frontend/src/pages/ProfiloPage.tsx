import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import type { Categoria } from '../types';
import * as offerteApi from '../api/offerte';
import { FormPubblicaOfferta } from '../components/FormPubblicaOfferta';

export const ProfiloPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [categorie, setCategorie] = useState<Categoria[]>([]);

  useEffect(() => {
    offerteApi.getCategorie().then(setCategorie).catch(console.error);
  }, []);

  if (!user) return null;

  return (
    <div className="page-container profilo-page">
      <div className="profilo-header-card">
        <div className="profilo-avatar-big">👤</div>
        <div className="profilo-details">
          <h2>{user.nomeCompleto}</h2>
          <p className="username-text">@{user.username}</p>
          <span className={`stato-badge stato-${user.attivo ? 'attivo' : 'sospeso'}`}>
            {user.attivo ? 'Account Attivo' : 'Account Sospeso'}
          </span>
        </div>

        <div className="profilo-saldo-box">
          <span className="saldo-title">Il tuo Saldo Ore</span>
          <div className="saldo-number">{user.saldoOre.toFixed(1)}<span>h</span></div>
          <p className="saldo-tip">
            Offri un servizio per accumulare altre ore da spendere nella comunità!
          </p>
        </div>
      </div>

      <div className="profilo-actions-section mt-4">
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
