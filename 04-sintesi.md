# OraPerOra – Considerazioni conclusive

> Documento di sintesi del proof-of-concept. Stack: **Spring Boot** (back-end, porta 8080) + **React + TypeScript + Vite** (front-end, porta 5173 in dev), database **PostgreSQL** con dati iniziali in `data.sql`.

---

## 1. Adeguatezza dei framework utilizzati

**Spring Boot** si è rivelato molto adatto a questo tipo di applicazione, la cui logica di business è prevalentemente lato server: è il server a imporre le regole dello scambio (controllo del saldo, transizione di stato delle richieste, trasferimento delle ore), esattamente come nel caso del gioco da tavolo citato in consegna — se il saldo fosse gestito dal client, chiunque potrebbe "imbrogliare". La suddivisione in `@RestController` / `@Service` / `Repository` ha reso naturale tenere i controller snelli e concentrare le regole (accettazione solo con saldo sufficiente, conferma del richiedente, permessi del moderatore) nei service. Il principale intoppo riscontrato riguarda la serializzazione JSON delle relazioni bidirezionali JPA (riferimenti circolari `Offerta ↔ RichiestaScambio`), risolto restituendo DTO/proiezioni invece delle entità.

**React + TypeScript + Vite** è stata una scelta altrettanto comoda per la SPA: il modello a componenti ha permesso di riutilizzare card, form e badge in più pagine, e TypeScript ha evitato diversi errori sui tipi dei DTO scambiati con il back-end. La gestione dell'utente corrente tramite un `AuthContext` ha semplificato sia la comunicazione fra componenti fratelli (filtri ↔ lista offerte) sia l'aggiornamento del saldo nella navbar quando un altro componente completa uno scambio. Vite ha reso il ciclo di sviluppo molto rapido (hot reload istantaneo).

Difficoltà pratica: la gestione della sessione via cookie HttpOnly richiede attenzione al CORS (`credentials: 'include'` sul client e origini consentite sul server); una volta configurato, il meccanismo è risultato semplice e adeguato alla consegna.

## 2. Idee sul deployment

Per rendere l'applicazione disponibile al mondo immaginiamo due passi:

1. **Build del front-end** (`npm run build`) servita come contenuto statico direttamente da Spring Boot (cartella `static`), così da avere un unico artefatto — un JAR eseguibile — ed eliminare il problema CORS.
2. **Pubblicazione** su un servizio cloud: il JAR su una piattaforma tipo Render/Railway/Fly.io o un VPS con Docker, e PostgreSQL gestito (o in container nello stesso compose). Andrebbero poi spostate in variabili d'ambiente le credenziali del DB, oggi in chiaro in `application.properties`, e attivato HTTPS tramite reverse proxy (Nginx o quello fornito dalla piattaforma).

## 3. Strumenti utili in prospettiva

Per implementare il resto dell'applicazione servirebbero:

- **Spring Security + BCrypt** per password realmente protette e gestione dei ruoli a livello di framework;
- **Bean Validation** (`@Valid`, `@NotBlank`, …) per validare i DTO in ingresso;
- **notifiche** (email con Spring Mail, o WebSocket per notifiche in tempo reale su richieste ricevute);
- **paginazione e ricerca full-text** (Spring Data `Pageable`, eventualmente PostgreSQL full-text o Elasticsearch);
- **upload di immagini** per avatar e foto dei servizi (con storage tipo S3);
- **test automatici**: JUnit/MockMvc per il back-end, Vitest/React Testing Library per il front-end.

## 4. Problematiche su scala reale

- **Sicurezza:** password attualmente in chiaro e sessione semplificata vanno bene solo in ambito didattico; in produzione servirebbero hashing, protezione CSRF, rate limiting e HTTPS obbligatorio.
- **Privacy:** l'app tratta dati personali e relazioni fra vicini; servirebbero minimizzazione dei dati, consenso informato e possibilità di cancellazione dell'account (GDPR).
- **Traffico e concorrenza:** il trasferimento di ore deve rimanere atomico anche con molti utenti contemporanei (transazioni JPA già usate; andrebbero aggiunti vincoli di integrità e gestione dei conflitti di aggiornamento concorrente del saldo).
- **Responsiveness:** già curata nel prototipo (layout a griglia adattiva), ma andrebbe verificata su dispositivi reali e connessioni lente.

## 5. Accessibilità e inclusività

Il tema dell'app è per sua natura inclusivo: dà valore a competenze che non hanno mercato e coinvolge categorie spesso escluse (pensionati, studenti). Sul piano tecnico abbiamo curato: contrasto dei colori, stati `:focus-visible` ben visibili, rispetto di `prefers-reduced-motion` per ridurre le animazioni, e testi con dimensioni leggibili. Restano margini di miglioramento: attributi ARIA completi per modali e tab, navigazione interamente da tastiera verificata, e linguaggio ancora più semplice per utenti con poca dimestichezza digitale — che per una banca del tempo di quartiere sono parte del pubblico, non un'eccezione.
