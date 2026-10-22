import React from 'react';

const LABELS = ['Scarso', 'Sufficiente', 'Buono', 'Molto buono', 'Eccellente'];

interface StarRatingProps {
  value: number;
  onChange: (v: number) => void;
  name: string;
}

export const StarRating: React.FC<StarRatingProps> = ({ value, onChange, name }) => (
  <div className="flex flex-wrap items-center">
    <fieldset className="star-rating">
      <legend className="visually-hidden">Voto da 1 a 5 stelle</legend>
      {[5, 4, 3, 2, 1].map((n) => (
        <React.Fragment key={n}>
          <input
            type="radio"
            id={`${name}-${n}`}
            name={name}
            value={n}
            checked={value === n}
            onChange={() => onChange(n)}
          />
          <label htmlFor={`${name}-${n}`} title={`${n}/5 ${LABELS[n - 1]}`}>
            ★<span className="visually-hidden">{n} stelle</span>
          </label>
        </React.Fragment>
      ))}
    </fieldset>
    <span className="star-rating-hint" aria-live="polite">{value}/5 · {LABELS[value - 1]}</span>
  </div>
);
