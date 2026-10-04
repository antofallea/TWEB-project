// ─── Domain Types (aligned with Spring Boot DTOs) ──────────────────────────

export type Ruolo = 'MEMBRO' | 'MODERATORE';

export interface Utente {
  id: number;
  username: string;
  nomeCompleto: string;
  ruolo: Ruolo;
  saldoOre: number;
  attivo: boolean;
}

export interface Categoria {
  id: number;
  nome: string;
  descrizione: string;
}

export interface Offerta {
  id: number;
  titolo: string;
  descrizione: string;
  oreStimate: number;
  stato: 'ATTIVA' | 'RIMOSSA' | 'SOSPESA';
  createdAt: string;
  offerenteId: number;
  offerenteNome: string;
  categoriaId: number;
  categoriaNome: string;
}

export type StatoRichiesta =
  | 'IN_ATTESA'
  | 'ACCETTATA'
  | 'RIFIUTATA'
  | 'RITIRATA'
  | 'COMPLETATA';

export interface RichiestaScambio {
  id: number;
  oreRichieste: number;
  stato: StatoRichiesta;
  createdAt: string;
  richiedenteId: number;
  richiedenteNome: string;
  offertaId: number;
  offertaTitolo: string;
}

export interface Transazione {
  id: number;
  ore: number;
  tipo: 'DEBITO' | 'CREDITO' | 'BENVENUTO';
  descrizione: string;
  timestamp: string;
}

export type StatoSegnalazione = 'APERTA' | 'ARCHIVIATA' | 'INTERVENUTA';

export interface Segnalazione {
  id: number;
  motivo: string;
  stato: StatoSegnalazione;
  createdAt: string;
  segnalanteNome: string;
  offertaId?: number | string;
  utenteOggettoId?: number | string;
}

export interface Recensione {
  id?: number;
  voto: number;
  commento: string;
  createdAt?: string;
}

// ─── API Payload Types ────────────────────────────────────────────────────────

export interface LoginPayload {
  username: string;
  password: string;
}

export interface NuovaOffertaPayload {
  categoriaId: number;
  titolo: string;
  descrizione: string;
  oreStimate: number;
}

export interface NuovaRichiestaPayload {
  offertaId: number;
  oreRichieste: number;
}

export interface NuovaCategoriaPayload {
  nome: string;
  descrizione: string;
}

export interface NuovaSegnalazionePayload {
  motivo: string;
  offertaId?: number;
  utenteOggettoId?: number;
}

export interface RecensionePayload {
  voto: number;
  commento: string;
}
