import React, { useState, useEffect } from 'react';
import type { Transazione } from '../types';
import * as scambiApi from '../api/scambi';
import { GlowCard } from '../components/GlowCard';
import { PageHero } from '../components/PageHero';
import { EmptyState } from '../components/EmptyState';
import { CountUp } from '../components/CountUp';
import { formatDateTime } from '../utils/ui';

type Filtro = 'TUTTE' | 'CREDITO' | 'DEBITO';

const isCredit = (t: Transazione) => t.tipo === 'CREDITO' || t.tipo === 'BENVENUTO';

export const StoricoPage: React.FC = () => {
  const [storico, setStorico] = useState<Transazione[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState<Filtro>('TUTTE');

  useEffect(() => {
    scambiApi
      .getStorico()
      .then(setStorico)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totaleCrediti = storico.filter(isCredit).reduce((acc, t) => acc + t.ore, 0);
  const totaleDebiti = storico.filter((t) => t.tipo === 'DEBITO').reduce((acc, t) => acc + t.ore, 0);
  const totaleMovimentato = totaleCrediti + totaleDebiti;
  const quotaCrediti = totaleMovimentato > 0 ? (totaleCrediti / totaleMovimentato) * 100 : 0;

  const storicoFiltrato = storico.filter((t) => {
    if (filtroTipo === 'CREDITO') return isCredit(t);
    if (filtroTipo === 'DEBITO') return t.tipo === 'DEBITO';
    return true;
  });

  const filtri: { id: Filtro; label: string; tone: string }[] = [
    { id: 'TUTTE', label: `Tutte (${storico.length})`, tone: '' },
    { id: 'CREDITO', label: `Accrediti (+${totaleCrediti.toFixed(1)}h)`, tone: 'chip--success' },
    { id: 'DEBITO', label: `Addebiti (-${totaleDebiti.toFixed(1)}h)`, tone: 'chip--danger' },
  ];

  const hasData = !loading && storico.length > 0;

  return (
    <div className="page-container">
      <PageHero
        icon="📒"
        eyebrow="Trasparenza"
        title="Registro Transazioni"
        lead="Registro trasparente di tutti i movimenti di ore sul tuo account."
      />

      {hasData && (
        <>
          <div className="storico-summary animate-slide-up delay-100">
            <GlowCard className="stat-card stat-card--success">
              <span className="stat-icon" aria-hidden="true">📈</span>
              <div>
                <p className="stat-label">Ore Guadagnate</p>
                <p className="stat-value text-success">+<CountUp value={totaleCrediti} />h</p>
              </div>
            </GlowCard>
            <GlowCard className="stat-card stat-card--danger">
              <span className="stat-icon" aria-hidden="true">📉</span>
              <div>
                <p className="stat-label">Ore Spese</p>
                <p className="stat-value text-danger">-<CountUp value={totaleDebiti} />h</p>
              </div>
            </GlowCard>
            <GlowCard className="stat-card stat-card--neutral">
              <span className="stat-icon" aria-hidden="true">🔄</span>
              <div>
                <p className="stat-label">Movimenti Totali</p>
                <p className="stat-value"><CountUp value={storico.length} decimals={0} /></p>
              </div>
            </GlowCard>
          </div>

          <div className="balance-bar animate-slide-up delay-200">
            <div className="balance-bar-head">
              <span>Accrediti <strong>{Math.round(quotaCrediti)}%</strong></span>
              <span>Addebiti <strong>{Math.round(100 - quotaCrediti)}%</strong></span>
            </div>
            <div
              className="balance-track"
              role="img"
              aria-label={`Accrediti ${Math.round(quotaCrediti)}% e addebiti ${Math.round(100 - quotaCrediti)}% delle ore movimentate`}
            >
              <span className="is-credit" style={{ width: `${quotaCrediti}%` }} />
              <span className="is-debit" style={{ width: `${100 - quotaCrediti}%` }} />
            </div>
          </div>

          <div className="storico-toolbar animate-slide-up delay-200">
            <span className="toolbar-label">Filtra</span>
            <div className="chip-group" role="group" aria-label="Filtra per tipo di movimento">
              {filtri.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`chip ${f.tone}`}
                  aria-pressed={filtroTipo === f.id}
                  onClick={() => setFiltroTipo(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {loading ? (
        <div className="spinner-center" role="status">
          <div className="spinner" />
          Caricamento movimenti...
        </div>
      ) : storico.length === 0 ? (
        <EmptyState icon="📋" title="Nessun movimento" text="Non ci sono ancora movimenti registrati." />
      ) : (
        <div className="table-storico animate-slide-up delay-300">
          <div className="table-responsive-wrapper">
            <table className="table table--stack">
              <thead>
                <tr>
                  <th>Data e Ora</th>
                  <th>Descrizione</th>
                  <th>Tipo</th>
                  <th className="text-right">Variazione Ore</th>
                </tr>
              </thead>
              <tbody>
                {storicoFiltrato.map((t) => (
                  <tr key={t.id}>
                    <td className="td-date" data-label="Data">{formatDateTime(t.timestamp)}</td>
                    <td data-label="Descrizione">{t.descrizione}</td>
                    <td>
                      <span className={`transazione-badge badge-${t.tipo.toLowerCase()}`}>{t.tipo}</span>
                    </td>
                    <td className={`text-right ore-col ${isCredit(t) ? 'text-success' : 'text-danger'}`}>
                      {isCredit(t) ? `+${t.ore.toFixed(1)}h` : `-${t.ore.toFixed(1)}h`}
                    </td>
                  </tr>
                ))}
                {storicoFiltrato.length === 0 && (
                  <tr className="table-empty-row">
                    <td colSpan={4}>Nessun movimento per il filtro selezionato.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
