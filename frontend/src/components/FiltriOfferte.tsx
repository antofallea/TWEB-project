import React from 'react';
import type { Categoria } from '../types';

interface FiltriOfferteProps {
  categorie: Categoria[];
  selectedCategoriaId: number | undefined;
  searchTerm: string;
  onCategoriaChange: (catId: number | undefined) => void;
  onSearchChange: (search: string) => void;
  onReset: () => void;
}

export const FiltriOfferte: React.FC<FiltriOfferteProps> = ({
  categorie,
  selectedCategoriaId,
  searchTerm,
  onCategoriaChange,
  onSearchChange,
  onReset,
}) => {
  const hasFilters = Boolean(searchTerm) || selectedCategoriaId !== undefined;

  return (
    <div className="filtri-box" role="search">
      <div className="filtri-row">
        <div className="form-group filtro-search">
          <label htmlFor="search-input">Cerca per parola chiave</label>
          <div className="search-input-wrapper">
            <input
              id="search-input"
              type="text"
              className="form-control"
              placeholder="Es. matematica, computer, riparazioni..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="btn-clear"
                onClick={() => onSearchChange('')}
                title="Cancella ricerca"
              >
                Cancella
              </button>
            )}
          </div>
        </div>

        <div className="form-group filtro-categoria">
          <label htmlFor="categoria-select">Filtra per categoria</label>
          <select
            id="categoria-select"
            className="form-control"
            value={selectedCategoriaId || 0}
            onChange={(e) => {
              const val = Number(e.target.value);
              onCategoriaChange(val === 0 ? undefined : val);
            }}
          >
            <option value={0}>Tutte le categorie</option>
            {categorie.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="filtro-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={onReset}
            disabled={!hasFilters}
          >
            Reimposta filtri
          </button>
        </div>
      </div>
    </div>
  );
};
