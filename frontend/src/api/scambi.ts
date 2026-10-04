import { get, post, patch } from './client';
import type { NuovaRichiestaPayload, RecensionePayload, RichiestaScambio, Transazione } from '../types';

export const getRichiesteRicevute = (): Promise<RichiestaScambio[]> =>
  get<RichiestaScambio[]>('/api/scambi/richieste/ricevute');

export const getRichiesteInviate = (): Promise<RichiestaScambio[]> =>
  get<RichiestaScambio[]>('/api/scambi/richieste/inviate');

export const creaRichiesta = (payload: NuovaRichiestaPayload): Promise<RichiestaScambio> =>
  post<RichiestaScambio>('/api/scambi/richieste', payload);

export const accettaRichiesta = (id: number): Promise<RichiestaScambio> =>
  patch<RichiestaScambio>(`/api/scambi/richieste/${id}/accetta`);

export const rifiutaRichiesta = (id: number): Promise<RichiestaScambio> =>
  patch<RichiestaScambio>(`/api/scambi/richieste/${id}/rifiuta`);

export const ritiraRichiesta = (id: number): Promise<RichiestaScambio> =>
  patch<RichiestaScambio>(`/api/scambi/richieste/${id}/ritira`);

export const confermaRichiesta = (id: number): Promise<RichiestaScambio> =>
  patch<RichiestaScambio>(`/api/scambi/richieste/${id}/conferma`);

export const getStorico = (): Promise<Transazione[]> =>
  get<Transazione[]>('/api/scambi/storico');

export const inviaRecensione = (id: number, payload: RecensionePayload): Promise<void> =>
  post<void>(`/api/scambi/richieste/${id}/recensione`, payload);
