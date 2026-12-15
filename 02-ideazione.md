# OraPerOra - Ideazione

## Scenari

1. **Sessione medio-lunga** (computer, tablet o smartphone): l'utente ha tempo davanti a sé, per esempio a casa la sera, e vuole esplorare le offerte della comunità, gestire il proprio profilo e seguire con calma i propri scambi.
2. **Uso rapido** (principalmente smartphone): l'utente controlla in pochi istanti se ha ricevuto richieste o conferma che un servizio è stato svolto, magari appena finito di aiutare un vicino.

Il livello di interazione richiesto è identico nei due scenari: cambia solo il dispositivo, quindi l'interfaccia dovrà essere responsive.

## Attori e obiettivi

Gli attori sono due: il **membro** (che può offrire e richiedere servizi) e il **moderatore**.

### Membro (scenari 1 e 2)
- effettuare il login
- consultare il proprio profilo e il proprio saldo ore
- esplorare le offerte (libera, per categoria, per ricerca, dettaglio di un'offerta)
- pubblicare un'offerta di servizio
- richiedere un servizio a un altro membro
- ritirare una richiesta non ancora accettata
- accettare o rifiutare una richiesta ricevuta
- confermare lo svolgimento di un servizio
- consultare lo storico delle transazioni
- lasciare una recensione dopo uno scambio
- segnalare un'offerta o un utente

### Moderatore (scenario 1)
- effettuare il login
- gestire le categorie di servizio
- esaminare le segnalazioni
- sospendere o riattivare un utente, o rimuovere un'offerta

## Casi d'uso

### Membro

**Login.** Il membro inserisce nome utente e password ed entra nell'applicazione. Le registrazioni non sono gestite dal prototipo: gli utenti sono predefiniti.

**Consultare profilo e saldo.** Il membro vede i propri dati, il saldo ore attuale (ogni iscritto parte con un piccolo credito di benvenuto) e lo storico delle transazioni.

**Esplorare le offerte.**
- *Esplorazione libera:* scorre tutte le offerte attive, ordinabili per data o per titolo.
- *Per categoria:* sceglie una categoria e vede solo le offerte corrispondenti.
- *Per ricerca:* inserisce parole chiave e vede le offerte che corrispondono.
- *Dettaglio:* seleziona un'offerta e ne vede descrizione, ore stimate, offerente e recensioni; da qui può richiedere il servizio.

**Pubblicare un'offerta.** Il membro sceglie una categoria, scrive titolo e descrizione e indica le ore stimate; l'offerta compare nell'elenco.

**Richiedere un servizio.** Dal dettaglio di un'offerta il membro indica le ore desiderate e invia la richiesta all'offerente. Non può richiedere un servizio proprio.

**Ritirare una richiesta.** Il membro consulta le richieste inviate e, se non sono ancora state accettate o rifiutate, può ritirarle.

**Accettare o rifiutare una richiesta ricevuta.** L'offerente consulta le richieste ricevute e le accetta o le rifiuta. L'accettazione ha effetto solo se in quel momento il richiedente ha un saldo sufficiente per coprire le ore.

**Confermare lo svolgimento.** Terminato il servizio, il richiedente lo conferma: il sistema trasferisce le ore dal suo saldo a quello dell'offerente e registra la transazione.

**Lasciare una recensione.** Dopo uno scambio concluso il richiedente assegna un voto e un commento all'offerente.

**Segnalare.** Il membro segnala un'offerta o un utente indicando il motivo; la segnalazione arriva al moderatore.

### Moderatore

**Gestire le categorie.** Il moderatore crea, rinomina o elimina categorie di servizio (non eliminabili se contengono offerte attive).

**Esaminare le segnalazioni.** Consulta l'elenco delle segnalazioni aperte e per ciascuna decide se archiviarla o intervenire.

**Sospendere o riattivare un utente / rimuovere un'offerta.** In caso di violazione, il moderatore sospende l'utente (che non può più accedere) o rimuove l'offerta.

## Proposta di implementazione

Per il proof-of-concept propongo di implementare i casi d'uso seguenti, perché insieme mostrano le idee essenziali dell'applicazione e coprono i requisiti minimi.

1. **Ciclo completo di uno scambio** (membro): esplorare le offerte (libera, per categoria, per ricerca) -> richiedere un servizio -> accettare o rifiutare -> confermare lo svolgimento con aggiornamento del saldo. È il cuore dell'applicazione, con logica che deve stare lato server (il saldo non può essere deciso dal client) e permette di mostrare la comunicazione tra componenti e l'aggiornamento di dati visualizzati altrove nella pagina.
2. **Gestione delle segnalazioni** (moderatore): segnalare (membro) ed esaminare e gestire (moderatore). Serve a mostrare due ruoli con permessi diversi, richiesti dalla traccia.

Insieme ai casi d'uso di contorno necessari (login, consultazione del saldo, pubblicazione di un'offerta), si ottiene un prototipo con:

- **Entità previste:** Utente, Categoria, Offerta, Richiesta di scambio, Transazione ore, Segnalazione (più Recensione, se il tempo lo permette).
- **Back-end:** almeno due controller (offerte e scambi / moderazione) e due service (logica degli scambi e gestione del saldo), oltre ai componenti dedicati al login.
- **Front-end:** single-page application con elenco offerte, filtri, dettaglio, form di richiesta e di segnalazione, pannello richieste, saldo e pannello del moderatore.

I casi d'uso non scelti (recensioni, gestione delle categorie, ritiro delle richieste) restano descritti qui come evoluzione dell'applicazione.
