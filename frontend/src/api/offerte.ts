import { get, post, del } from './client';
import type { Categoria, NuovaCategoriaPayload, NuovaOffertaPayload, Offerta } from '../types';

export const getOfferte = (categoriaId?: number, search?: string): Promise<Offerta[]> => {
  const params = new URLSearchParams();
  if (categoriaId !== undefined && categoriaId !== 0) params.set('categoria', String(categoriaId));
  if (search && search.trim() !== '') params.set('search', search.trim());
  const qs = params.toString();
  return get<Offerta[]>(`/api/offerte${qs ? `?${qs}` : ''}`);
};

export const getOfferta = (id: number): Promise<Offerta> =>
  get<Offerta>(`/api/offerte/${id}`);

export const creaOfferta = (payload: NuovaOffertaPayload): Promise<Offerta> =>
  post<Offerta>('/api/offerte', payload);

export const eliminaOfferta = (id: number): Promise<void> =>
  del<void>(`/api/offerte/${id}`);

export const getCategorie = (): Promise<Categoria[]> =>
  get<Categoria[]>('/api/categorie');

export const creaCategoria = (payload: NuovaCategoriaPayload): Promise<Categoria> =>
  post<Categoria>('/api/categorie', payload);

export const eliminaCategoria = (id: number): Promise<void> =>
  del<void>(`/api/categorie/${id}`);
