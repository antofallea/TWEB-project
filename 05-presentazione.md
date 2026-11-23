# OraPerOra – Presentazione del Progetto (Slide Outline)

> Template per la presentazione di 20-30 minuti all'esame orale di Tecnologie Web (TWEB).  
> Include i punti salienti, il copione suggerito per ciascuna slide e la guida alla demo pratica.

---

## Slide 1: Titolo e Introduzione
- **Titolo:** OraPerOra – Banca del Tempo Digitale di Quartiere
- **Sottotitolo:** Progetto di Tecnologie Web (TWEB) – A.A. 2024/2025
- **Candidati:** [Nome e Cognome Studente / Coppia]
- **Stack Tecnologico:** Spring Boot 3.3 (Back-end) + React 19 / TypeScript / Vite (Front-end) + PostgreSQL / H2

---

## Slide 2: Visione e Dominio Applicativo
- **Che cos'è:** Una piattaforma web comunitaria basata sulla reciprocità: scambiare competenze, piccoli aiuti e supporto pratico.
- **La regola aurea:** *1 ora vale 1 ora*, indipendentemente dalla natura del servizio (lezione scolastica = aiuto con smartphone = riparazione domestica).
- **Target di utenza:** Abitanti del quartiere, pensionati, studenti, professionisti desiderosi di stringere relazioni sociali.
- **Due Ruoli Principali:**
  1. **Membro:** pubblica offerte di aiuto, sfoglia il catalogo, richiede servizi, conferma lo svolgimento, lascia recensioni.
  2. **Moderatore:** gestisce le categorie tematiche, controlla le segnalazioni della comunità, sospende utenti o rimuove offerte abusive.

---

## Slide 3: Casi d'Uso Chiave Implementati (Proof of Concept)
1. **Ciclo Completo dello Scambio Solidale:**
   - Ricerca & Filtri interattivi delle offerte (per parola chiave e categoria).
   - Invio richiesta di scambio con vincolo di saldo orario.
   - Accettazione o rifiuto da parte dell'offerente.
   - Esecuzione del servizio e conferma da parte del richiedente.
   - Trasferimento atomico del credito orario tra i due saldi con registrazione transazioni.
   - Rilascio di recensione a 5 stelle.
2. **Moderazione e Sicurezza Comunitaria:**
   - Segnalazione rapida da parte dei membri con motivazione.
   - Dashboard dedicata al moderatore: archiviazione o sospensione immediata dell'account.
   - CRUD Categorie di servizio con protezione di integrità referenziale.

---

## Slide 4: Architettura di Sistema e Modello Dati
- **Pattern Architetturale:** Single Page Application (SPA) client-side disaccoppiata + RESTful Web Service server-side con sessione HTTP.
- **Entità JPA (7 entità con relative repository):**
  - `Utente`: credenziali, anagrafica, ruolo (`MEMBRO`, `MODERATORE`), stato (`attivo`) e `saldoOre`.
  - `Categoria`: tassonomia dei servizi offerti.
  - `Offerta`: annuncio con titolo, descrizione, ore stimate, offerente e categoria.
  - `RichiestaScambio`: ciclo di vita (`IN_ATTESA` → `ACCETTATA` → `COMPLETATA` o `RIFIUTATA`/`RITIRATA`).
  - `TransazioneOre`: traccia storica immutabile dei movimenti (`CREDITO`, `DEBITO`, `BENVENUTO`).
  - `Segnalazione`: ticket di vigilanza creato dai membri per il moderatore.
  - `Recensione`: valutazione qualitativa (1-5 stelle e commento) a scambio concluso.

---

## Slide 5: Dettagli Implementativi Front-End (React + TypeScript)
- **Componenti custom (zero librerie UI di terze parti):**
  - Oltre 15 componenti interattivi sviluppati ad-hoc con HTML5 semantico e SCSS/Tailwind.
- **Requisito: Comunicazione tra componenti fratelli:**
  - `FiltriOfferte` comunica i cambi di ricerca e categoria al componente genitore `OffertePage`, che ri-esegue la fetch e aggiorna il fratello `ListaOfferte`.
- **Requisito: Aggiornamento contemporaneo di viste su schermo:**
  - Al click di "Conferma svolgimento" nella schermata scambi (`TabInviate`), la transazione viene validata dal server e il trigger `refreshUser()` aggiorna istantaneamente il widget `SaldoBadge` nella `NavBar` sempre visibile in cima alla pagina.
- **Form POST:**
  - Form pubblicazione offerta (`FormPubblicaOfferta`), form richiesta scambio (`FormRichiesta`), form segnalazione (`FormSegnalazione`), form recensione e login.

---

## Slide 6: Dettagli Implementativi Back-End (Spring Boot)
- **Organizzazione a Livelli (Separazione delle responsabilità):**
  - Controller REST (`OffertaController`, `ScambioController`, `ModerazioneController`, `AuthController`).
  - Service Layer transazionale (`OffertaService`, `ScambioService`, `ModerazioneService`, `AuthService`).
  - Data Access Layer con Spring Data JPA.
- **Copertura API:**
  - 22 route REST (ben oltre il minimo di 12), comprendenti query params, path variables e payload JSON.
- **Regole di Business Server-Side:**
  - Impossibilità di richiedere una propria offerta.
  - Controllo del saldo prima dell'accettazione e prima del trasferimento.
  - Trasferimento atomico delle ore con `@Transactional`.
  - Protezione delle route moderatore con verifica di ruolo a livello di sessione.

---

## Slide 7: Scaletta della Demo dal Vivo (Live Demo)
1. **Accesso come Membro (Alice):**
   - Mostrare il saldo iniziale (5 ore di benvenuto).
   - Esplorazione offerte con filtri in tempo reale per categoria e parola chiave.
   - Invio richiesta di scambio per "Configurazione PC" di Bob.
2. **Accesso come secondo Membro (Bob):**
   - Apertura de "I Miei Scambi" → Richieste Ricevute.
   - Accettazione della richiesta di Alice.
3. **Conferma dello Scambio (Alice):**
   - Alice accede e conferma lo svolgimento: mostrare l'aggiornamento automatico del saldo nella NavBar.
   - Rilascio di recensione a 5 stelle.
   - Consultazione dello Storico Movimenti.
4. **Accesso come Moderatore (Mario):**
   - Accesso all'area riservata `/moderatore`.
   - Gestione categorie e risoluzione segnalazioni.

---

## Slide 8: Considerazioni Conclusive e Sviluppi Futuri
- **Adeguatezza:** Spring Boot e React si sono rivelati ottimali per un'architettura guidata da regole di business server-side rigide.
- **Deployment:** Containerizzazione con Docker + deploy su cloud (es. Railway/Render) o JAR monolitico con bundle frontend statico.
- **Prospettive future:** Notifiche push/WebSocket per avvisi in tempo reale, autenticazione con Spring Security + BCrypt e standard OAuth2.
- **Accessibilità & Inclusione:** Contrasto cromatico curato, rispetto `prefers-reduced-motion`, navigazione da tastiera e massima usabilità per persone di ogni fascia d'età.
