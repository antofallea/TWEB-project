import { get, patch, post } from './client';
import type { NuovaSegnalazionePayload, Segnalazione, StatoSegnalazione } from '../types';

export const getSegnalazioni = (stato?: StatoSegnalazione): Promise<Segnalazione[]> => {
  const qs = stato ? `?stato=${stato}` : '';
  return get<Segnalazione[]>(`/api/segnalazioni${qs}`);
};

export const creaSegnalazione = (payload: NuovaSegnalazionePayload): Promise<Segnalazione> =>
  post<Segnalazione>('/api/segnalazioni', payload);

export const archiviaSegnalazione = (id: number): Promise<Segnalazione> =>
  patch<Segnalazione>(`/api/segnalazioni/${id}/archivia`);

export const sospendiUtente = (id: number): Promise<void> =>
  patch<void>(`/api/utenti/${id}/sospendi`);

export const riattivaUtente = (id: number): Promise<void> =>
  patch<void>(`/api/utenti/${id}/riattiva`);
