import React from 'react';
import type { StatoRichiesta } from '../types';

interface ScambioTimelineProps {
  stato: StatoRichiesta;
  firstLabel: string;
}

const ORDER: StatoRichiesta[] = ['IN_ATTESA', 'ACCETTATA', 'COMPLETATA'];

// Visual progress of an exchange: sent → accepted → completed
export const ScambioTimeline: React.FC<ScambioTimelineProps> = ({ stato, firstLabel }) => {
  if (stato === 'RIFIUTATA' || stato === 'RITIRATA') return null;

  const current = ORDER.indexOf(stato);
  const labels = [firstLabel, 'Accettata', 'Completata'];
  const stepClass = (i: number) =>
    i < current || stato === 'COMPLETATA' ? 'step-done' : i === current ? 'step-active' : '';

  return (
    <div className="scambio-timeline" aria-label={`Progresso scambio: ${labels[current]}`}>
      {labels.map((label, i) => (
        <React.Fragment key={label}>
          {i > 0 && <div className={`timeline-line${i <= current ? ' line-done' : ''}`} />}
          <div className={`timeline-step ${stepClass(i)}`}>
            <span className="step-dot" />
            <span>{label}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};
