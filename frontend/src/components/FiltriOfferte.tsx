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

/**
 * Componente FiltriOfferte:
 * Componente fratello di ListaOfferte all'interno di OffertePage.
 * Comunica con il fratello risalendo lo stato al genitore comune (OffertePage).
 */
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
    <div className="filtri-container" role="search">
      <div className="filtri-grid">
        <div className="form-group filtro-search">
          <label htmlFor="search-input">Cerca per parola chiave</label>
          <div className="input-affix has-action search-input-wrapper">
            <span className="input-icon" aria-hidden="true">🔎</span>
            <input
              id="search-input"
              type="search"
              className="form-control"
              placeholder="Es. matematica, riparazioni, inglese..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => onSearchChange('')}
                aria-label="Cancella ricerca"
                title="Cancella ricerca"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="form-group filtro-categoria">
          <label htmlFor="categoria-select">Filtra per categoria</label>
          <div className="input-affix">
            <span className="input-icon" aria-hidden="true">🏷️</span>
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
        </div>

        <div className="filtro-actions">
          <button type="button" className="btn btn-outline" onClick={onReset} disabled={!hasFilters}>
            <span className="reset-icon" aria-hidden="true">↻</span> Reimposta filtri
          </button>
        </div>
      </div>
    </div>
  );
};
