# OraPerOra - Progettazione

> Banca del tempo digitale di quartiere  
> Stack: **Spring Boot** (back-end) + **React + TypeScript + Vite** (front-end)

---

## 1. Diagramma delle Entità (ER / Classi JPA)

```mermaid
erDiagram
    UTENTE {
        Long id PK
        String username
        String passwordHash
        String nomeCompleto
        String email
        String ruolo "MEMBRO | MODERATORE"
        Boolean attivo
        Double saldoOre
    }

    CATEGORIA {
        Long id PK
        String nome
        String descrizione
    }

    OFFERTA {
        Long id PK
        String titolo
        String descrizione
        Double oreStimate
        String stato "ATTIVA | RIMOSSA | SOSPESA"
        LocalDateTime createdAt
    }

    RICHIESTA_SCAMBIO {
        Long id PK
        Double oreRichieste
        String stato "IN_ATTESA | ACCETTATA | RIFIUTATA | RITIRATA | COMPLETATA"
        LocalDateTime createdAt
    }

    TRANSAZIONE_ORE {
        Long id PK
        Double ore
        String tipo "DEBITO | CREDITO | BENVENUTO"
        String descrizione
        LocalDateTime timestamp
    }

    SEGNALAZIONE {
        Long id PK
        String motivo
        String stato "APERTA | ARCHIVIATA | INTERVENUTA"
        LocalDateTime createdAt
    }

    RECENSIONE {
        Long id PK
        Integer voto "1-5"
        String commento
        LocalDateTime createdAt
    }

    UTENTE ||--o{ OFFERTA : "pubblica"
    CATEGORIA ||--o{ OFFERTA : "categorizza"
    UTENTE ||--o{ RICHIESTA_SCAMBIO : "invia (richiedente)"
    OFFERTA ||--o{ RICHIESTA_SCAMBIO : "riceve"
    RICHIESTA_SCAMBIO ||--o| TRANSAZIONE_ORE : "genera"
    UTENTE ||--o{ TRANSAZIONE_ORE : "coinvolge"
    UTENTE ||--o{ SEGNALAZIONE : "crea (segnalante)"
    OFFERTA ||--o| SEGNALAZIONE : "oggetto (opzionale)"
    UTENTE ||--o| SEGNALAZIONE : "oggetto utente (opzionale)"
    RICHIESTA_SCAMBIO ||--o| RECENSIONE : "genera"
    UTENTE ||--o{ RECENSIONE : "scrive"
```

> `OFFERTA.offerente` e `RICHIESTA_SCAMBIO.richiedente` sono FK verso `UTENTE`, omesse dall'ER per leggibilità e modellate come `@ManyToOne` in JPA.

---

## 2. Diagramma delle Classi (Back-end Spring)

```mermaid
classDiagram
    class Utente {
        -Long id
        -String username
        -String passwordHash
        -String nomeCompleto
        -String email
        -String ruolo
        -Boolean attivo
        -Double saldoOre
    }

    class Categoria {
        -Long id
        -String nome
        -String descrizione
    }

    class Offerta {
        -Long id
        -String titolo
        -String descrizione
        -Double oreStimate
        -String stato
        -LocalDateTime createdAt
        -Utente offerente
        -Categoria categoria
    }

    class RichiestaScambio {
        -Long id
        -Double oreRichieste
        -String stato
        -LocalDateTime createdAt
        -Utente richiedente
        -Offerta offerta
    }

    class TransazioneOre {
        -Long id
        -Double ore
        -String tipo
        -String descrizione
        -LocalDateTime timestamp
        -Utente utente
    }

    class Segnalazione {
        -Long id
        -String motivo
        -String stato
        -LocalDateTime createdAt
        -Utente segnalante
        -Offerta offertaOggetto
        -Utente utenteOggetto
    }

    class Recensione {
        -Long id
        -Integer voto
        -String commento
        -LocalDateTime createdAt
        -Utente autore
        -RichiestaScambio scambio
    }

    %% --- Controllers ---
    class AuthController {
        +login(req) ResponseEntity
        +logout() ResponseEntity
        +me() ResponseEntity
    }

    class OffertaController {
        +getAll(categoria, search) ResponseEntity
        +getById(id) ResponseEntity
        +create(dto) ResponseEntity
        +remove(id) ResponseEntity
    }

    class ScambioController {
        +richiesteRicevute() ResponseEntity
        +richiesteInviate() ResponseEntity
        +creaRichiesta(offertaId, dto) ResponseEntity
        +accetta(id) ResponseEntity
        +rifiuta(id) ResponseEntity
        +ritira(id) ResponseEntity
        +conferma(id) ResponseEntity
        +getStorico() ResponseEntity
        +creaRecensione(id, dto) ResponseEntity
    }

    class ModerazioneController {
        +getSegnalazioni(stato) ResponseEntity
        +creaSegnalazione(dto) ResponseEntity
        +archiviaSegnalazione(id) ResponseEntity
        +sospendi(utenteId) ResponseEntity
        +riattiva(utenteId) ResponseEntity
        +rimuoviOfferta(id) ResponseEntity
        +getCategorie() ResponseEntity
        +creaCategoria(dto) ResponseEntity
        +eliminaCategoria(id) ResponseEntity
    }

    %% --- Services ---
    class AuthService {
        +authenticate(username, password) Utente
        +currentUser(session) Utente
    }

    class OffertaService {
        +cerca(filtri) List~Offerta~
        +pubblica(utente, dto) Offerta
        +rimuovi(id, utente) void
    }

    class ScambioService {
        +creaRichiesta(richiedente, offerta, ore) RichiestaScambio
        +accetta(id, utente) RichiestaScambio
        +rifiuta(id, utente) RichiestaScambio
        +ritira(id, utente) RichiestaScambio
        +confermaCompletamento(id, utente) TransazioneOre
        +getStorico(utente) List~TransazioneOre~
    }

    class ModerazioneService {
        +segnala(dto, utente) Segnalazione
        +esamina(id) List~Segnalazione~
        +archivia(id) void
        +sospendiUtente(id) void
        +riattivaUtente(id) void
        +gestisciCategorie() List~Categoria~
    }

    OffertaController --> OffertaService
    ScambioController --> ScambioService
    ModerazioneController --> ModerazioneService
    AuthController --> AuthService
    OffertaService --> Offerta
    OffertaService --> Utente
    ScambioService --> RichiestaScambio
    ScambioService --> TransazioneOre
    ModerazioneService --> Segnalazione
    ModerazioneService --> Categoria
    Offerta --> Utente
    Offerta --> Categoria
    RichiestaScambio --> Utente
    RichiestaScambio --> Offerta
    Recensione --> RichiestaScambio
    Segnalazione --> Utente
    Segnalazione --> Offerta
```

---

## 3. Diagramma dei Casi d'Uso (Use Case)

```mermaid
flowchart LR
    Membro(["Membro"])
    Moderatore(["Moderatore"])

    subgraph UC_Auth["Autenticazione"]
        UC1["Login / Logout"]
    end

    subgraph UC_Profilo["Profilo"]
        UC2["Consulta profilo e saldo"]
        UC3["Consulta storico transazioni"]
    end

    subgraph UC_Offerte["Offerte"]
        UC4["Esplora offerte (libera / categoria / ricerca)"]
        UC5["Vedi dettaglio offerta"]
        UC6["Pubblica offerta"]
    end

    subgraph UC_Scambio["Ciclo Scambio"]
        UC7["Richiedi servizio"]
        UC8["Ritira richiesta"]
        UC9["Accetta / Rifiuta richiesta ricevuta"]
        UC10["Conferma svolgimento"]
        UC11["Lascia recensione"]
    end

    subgraph UC_Segnalazione["Segnalazioni"]
        UC12["Segnala offerta / utente"]
        UC13["Esamina segnalazioni"]
        UC14["Sospendi utente / rimuovi offerta"]
    end

    subgraph UC_Moderazione["Moderazione Categorie"]
        UC15["Gestisci categorie"]
    end

    Membro --> UC1
    Membro --> UC2
    Membro --> UC3
    Membro --> UC4
    Membro --> UC5
    Membro --> UC6
    Membro --> UC7
    Membro --> UC8
    Membro --> UC9
    Membro --> UC10
    Membro --> UC11
    Membro --> UC12

    Moderatore --> UC1
    Moderatore --> UC13
    Moderatore --> UC14
    Moderatore --> UC15

    UC5 --> UC7
    UC10 --> UC11
```

---

## 4. Diagramma di Sequenza - Ciclo Completo di uno Scambio

```mermaid
sequenceDiagram
    actor R as Richiedente
    actor O as Offerente
    participant FE as React SPA
    participant SC as ScambioController
    participant SS as ScambioService
    participant DB as Database

    R->>FE: Clicca "Richiedi servizio" (offertaId, ore)
    FE->>SC: POST /api/scambi/richieste {offertaId, ore}
    SC->>SS: creaRichiesta(richiedente, offerta, ore)
    SS->>DB: checkSaldo(richiedente)
    DB-->>SS: saldo OK
    SS->>DB: save(RichiestaScambio{stato=IN_ATTESA})
    DB-->>SS: richiestaId
    SS-->>SC: RichiestaScambioDTO
    SC-->>FE: 201 Created
    FE-->>R: "Richiesta inviata"

    O->>FE: Apre pannello richieste ricevute
    FE->>SC: GET /api/scambi/richieste/ricevute
    SC-->>FE: lista richieste
    FE-->>O: mostra richiesta

    O->>FE: Clicca "Accetta"
    FE->>SC: PATCH /api/scambi/richieste/{id}/accetta
    SC->>SS: accetta(id, offerente)
    SS->>DB: checkSaldo(richiedente) again
    SS->>DB: update stato=ACCETTATA
    SS-->>SC: OK
    SC-->>FE: 200 OK
    FE-->>O: "Richiesta accettata"

    Note over R,DB: Il servizio viene svolto nella realtà

    R->>FE: Clicca "Conferma svolgimento"
    FE->>SC: PATCH /api/scambi/richieste/{id}/conferma
    SC->>SS: confermaCompletamento(id, richiedente)
    SS->>DB: saldoRichiedente -= ore
    SS->>DB: saldoOfferente += ore
    SS->>DB: save(TransazioneOre x2)
    SS->>DB: update stato=COMPLETATA
    SS-->>SC: TransazioneOreDTO
    SC-->>FE: 200 OK
    FE-->>R: Aggiorna saldo in tempo reale
```

---

## 5. Diagramma di Stato - RichiestaScambio

```mermaid
stateDiagram-v2
    [*] --> IN_ATTESA : Richiedente invia richiesta
    IN_ATTESA --> ACCETTATA : Offerente accetta\n(saldo sufficiente)
    IN_ATTESA --> RIFIUTATA : Offerente rifiuta
    IN_ATTESA --> RITIRATA : Richiedente ritira
    ACCETTATA --> COMPLETATA : Richiedente conferma svolgimento\n(-> trasferimento ore)
    RIFIUTATA --> [*]
    RITIRATA --> [*]
    COMPLETATA --> [*]
```

---

## 6. Architettura Applicativa (C4 - Livello Contenitori)

```mermaid
flowchart TD
    subgraph Browser["Browser / Smartphone"]
        FE["React SPA\n(TypeScript + Vite)\nPorta: 5173 in dev"]
    end

    subgraph Server["Server"]
        BE["Spring Boot\n(REST API)\nPorta: 8080"]
        DB[("H2 / PostgreSQL\nDB Relazionale")]
    end

    FE -- "HTTP/JSON REST\n(fetch API)" --> BE
    BE -- "JPA / Hibernate" --> DB
```

> **Nota:**
> In development: CORS configurato in Spring per accettare `http://localhost:5173`.
> In produzione: front-end servito come static build dallo stesso server Spring, oppure separati dietro reverse proxy (Nginx).

---

## 7. Route API - Mappa Completa

| Metodo | Path | Auth | Descrizione |
|--------|------|------|-------------|
| `POST` | `/api/auth/login` | - | Login con username e password |
| `POST` | `/api/auth/logout` | Autenticato | Logout, invalida sessione |
| `GET` | `/api/auth/me` | Autenticato | Utente corrente + saldo |
| `GET` | `/api/offerte` | Autenticato | Lista offerte (query: `categoria`, `search`) |
| `GET` | `/api/offerte/{id}` | Autenticato | Dettaglio singola offerta |
| `POST` | `/api/offerte` | MEMBRO | Crea nuova offerta |
| `DELETE` | `/api/offerte/{id}` | MODERATORE | Rimuovi offerta |
| `GET` | `/api/categorie` | Autenticato | Lista categorie |
| `POST` | `/api/categorie` | MODERATORE | Crea categoria |
| `DELETE` | `/api/categorie/{id}` | MODERATORE | Elimina categoria |
| `GET` | `/api/scambi/richieste/ricevute` | MEMBRO | Richieste ricevute |
| `GET` | `/api/scambi/richieste/inviate` | MEMBRO | Richieste inviate |
| `POST` | `/api/scambi/richieste` | MEMBRO | Crea richiesta di scambio |
| `PATCH` | `/api/scambi/richieste/{id}/accetta` | MEMBRO | Accetta richiesta ricevuta |
| `PATCH` | `/api/scambi/richieste/{id}/rifiuta` | MEMBRO | Rifiuta richiesta ricevuta |
| `PATCH` | `/api/scambi/richieste/{id}/ritira` | MEMBRO | Ritira richiesta inviata |
| `PATCH` | `/api/scambi/richieste/{id}/conferma` | MEMBRO | Conferma svolgimento (trasferisce ore) |
| `GET` | `/api/scambi/storico` | MEMBRO | Storico transazioni ore |
| `POST` | `/api/scambi/richieste/{id}/recensione` | MEMBRO | Lascia recensione |
| `GET` | `/api/segnalazioni` | MODERATORE | Lista segnalazioni (query: `stato`) |
| `POST` | `/api/segnalazioni` | MEMBRO | Crea segnalazione |
| `PATCH` | `/api/segnalazioni/{id}/archivia` | MODERATORE | Archivia segnalazione |
| `PATCH` | `/api/utenti/{id}/sospendi` | MODERATORE | Sospendi utente |
| `PATCH` | `/api/utenti/{id}/riattiva` | MODERATORE | Riattiva utente |

> **Totale route escluso login/logout/me: 21** (oltre il minimo richiesto di 12).

---

## 8. Gerarchia Componenti React

```mermaid
flowchart TD
    App --> AuthProvider
    App --> BrowserRouter

    BrowserRouter --> LoginPage
    BrowserRouter --> MainLayout

    MainLayout --> NavBar
    MainLayout --> Outlet

    Outlet --> OffertePage
    Outlet --> ProfiloPage
    Outlet --> StoricoPage
    Outlet --> RichiestePage
    Outlet --> ModeratorePage

    OffertePage --> FiltriOfferte
    OffertePage --> ListaOfferte
    OffertePage --> DettaglioOffertaModal
    ListaOfferte --> CardOfferta
    ListaOfferte --> EmptyState
    DettaglioOffertaModal --> FormRichiesta
    DettaglioOffertaModal --> FormSegnalazione

    RichiestePage --> PageHero
    RichiestePage --> TabsNav
    RichiestePage --> TabRicevute
    RichiestePage --> TabInviate
    TabInviate --> StarRating

    ProfiloPage --> PageHero
    ProfiloPage --> FormPubblicaOfferta

    ModeratorePage --> PageHero
    ModeratorePage --> TabsNav
    ModeratorePage --> CardSegnalazione
    ModeratorePage --> GestioneCategorie
```

> **Comunicazione fra componenti fratelli:**
> `FiltriOfferte` e `ListaOfferte` sono fratelli sotto `OffertePage`. Il filtro aggiorna lo stato in `OffertePage` (via callback), che ri-esegue la fetch e passa i risultati aggiornati a `ListaOfferte`.
>
> **Componente che aggiorna un altro visibile contemporaneamente:**
> Quando `TabInviate` conferma lo svolgimento di uno scambio (`PATCH /api/scambi/richieste/{id}/conferma`), richiama `refreshUser()` di `AuthContext`, aggiornando subito il saldo ore visualizzato nella `NavBar` in cima alla pagina.

---

## 9. Checklist Requisiti Minimi

### Back-end
| Requisito | Soddisfatto da |
|-----------|---------------|
| >= 12 route (escluso auth) | 21 route mappate nella tabella al punto 7 |
| >= 2 `@RestController` (escluso auth) | `OffertaController`, `ScambioController`, `ModerazioneController` |
| >= 2 `@Service` (escluso auth) | `OffertaService`, `ScambioService`, `ModerazioneService` |
| >= 6 `@Entity` | `Utente`, `Categoria`, `Offerta`, `RichiestaScambio`, `TransazioneOre`, `Segnalazione`, `Recensione` |
| >= 2 ruoli con permessi diversi | `MEMBRO` e `MODERATORE` |
| Query string params | `GET /api/offerte?categoria=&search=`, `GET /api/segnalazioni?stato=` |
| Path variables | `/{id}`, `/richieste/{id}/accetta`, ecc. |
| Request body | `POST /api/offerte`, `POST /api/scambi/richieste`, `POST /api/segnalazioni`, ecc. |

### Front-end
| Requisito | Soddisfatto da |
|-----------|---------------|
| TypeScript | Progetto Vite + React + TypeScript |
| HTML + CSS | Struttura JSX + foglio di stile `styles.css` |
| SPA con >= 8 componenti | Pagine + componenti dedicati (`NavBar`, `FiltriOfferte`, `ListaOfferte`, `CardOfferta`, `DettaglioOffertaModal`, `FormRichiesta`, `FormPubblicaOfferta`, `FormSegnalazione`, `TabRicevute`, `TabInviate`, `StarRating`, `CardSegnalazione`, `GestioneCategorie`, `TabsNav`, ecc.) |
| >= 2 form con POST | `FormRichiesta`, `FormPubblicaOfferta`, `FormSegnalazione`, form recensione |
| Comunicazione fratelli via genitore | `FiltriOfferte` <-> `OffertePage` <-> `ListaOfferte` |
| Componente aggiorna un altro visibile | Conferma scambio in `TabInviate` -> aggiorna saldo ore in `NavBar` |
| Login per >= 2 tipologie utente | `MEMBRO` e `MODERATORE` con viste e permessi diversi |
| Interazione con back-end (fetch) | Tutte le route del punto 7 |
