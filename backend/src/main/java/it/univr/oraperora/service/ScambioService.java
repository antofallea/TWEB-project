package it.univr.oraperora.service;

import it.univr.oraperora.entity.*;
import it.univr.oraperora.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ScambioService {

    private final RichiestaScambioRepository richiestaRepo;
    private final OffertaRepository offertaRepo;
    private final TransazioneOreRepository transazioneRepo;
    private final UtenteRepository utenteRepo;
    private final RecensioneRepository recensioneRepo;

    public ScambioService(RichiestaScambioRepository richiestaRepo,
                          OffertaRepository offertaRepo,
                          TransazioneOreRepository transazioneRepo,
                          UtenteRepository utenteRepo,
                          RecensioneRepository recensioneRepo) {
        this.richiestaRepo = richiestaRepo;
        this.offertaRepo = offertaRepo;
        this.transazioneRepo = transazioneRepo;
        this.utenteRepo = utenteRepo;
        this.recensioneRepo = recensioneRepo;
    }

    public List<RichiestaScambio> getRicevute(Utente offerente) {
        return richiestaRepo.findRicevuteByOfferente(offerente);
    }

    public List<RichiestaScambio> getInviate(Utente richiedente) {
        return richiestaRepo.findByRichiedenteOrderByCreatedAtDesc(richiedente);
    }

    /** Crea una nuova richiesta di scambio. */
    @Transactional
    public RichiestaScambio creaRichiesta(Utente richiedente, Long offertaId, Double ore) {
        if (richiedente.getRuolo() != Utente.Ruolo.MEMBRO) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Solo i membri possono richiedere servizi");
        }
        if (ore == null || ore <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le ore richieste devono essere maggiori di zero");
        }
        if (richiedente.getSaldoOre() < ore) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Saldo ore insufficiente");
        }
        Offerta offerta = offertaRepo.findById(offertaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Offerta non trovata"));

        if (offerta.getStato() != Offerta.Stato.ATTIVA) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Offerta non disponibile");
        }
        if (offerta.getOfferente().getId().equals(richiedente.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Non puoi richiedere il tuo stesso servizio");
        }

        RichiestaScambio richiesta = new RichiestaScambio();
        richiesta.setRichiedente(richiedente);
        richiesta.setOfferta(offerta);
        richiesta.setOreRichieste(ore);
        return richiestaRepo.save(richiesta);
    }

    /** L'offerente accetta la richiesta e controlla il saldo del richiedente. */
    @Transactional
    public RichiestaScambio accetta(Long id, Utente offerente) {
        RichiestaScambio richiesta = getRichiestaById(id);
        checkOfferente(richiesta, offerente);
        checkStato(richiesta, RichiestaScambio.Stato.IN_ATTESA);

        Utente richiedente = richiesta.getRichiedente();
        if (richiedente.getSaldoOre() < richiesta.getOreRichieste()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Saldo del richiedente insufficiente");
        }

        richiesta.setStato(RichiestaScambio.Stato.ACCETTATA);
        return richiestaRepo.save(richiesta);
    }

    /** L'offerente rifiuta la richiesta. */
    @Transactional
    public RichiestaScambio rifiuta(Long id, Utente offerente) {
        RichiestaScambio richiesta = getRichiestaById(id);
        checkOfferente(richiesta, offerente);
        checkStato(richiesta, RichiestaScambio.Stato.IN_ATTESA);
        richiesta.setStato(RichiestaScambio.Stato.RIFIUTATA);
        return richiestaRepo.save(richiesta);
    }

    /** Il richiedente ritira la richiesta (solo se ancora IN_ATTESA). */
    @Transactional
    public RichiestaScambio ritira(Long id, Utente richiedente) {
        RichiestaScambio richiesta = getRichiestaById(id);
        checkRichiedente(richiesta, richiedente);
        checkStato(richiesta, RichiestaScambio.Stato.IN_ATTESA);
        richiesta.setStato(RichiestaScambio.Stato.RITIRATA);
        return richiestaRepo.save(richiesta);
    }

    /**
     * Il richiedente conferma che il servizio è stato svolto.
     * Trasferisce le ore: richiedente -> offerente.
     */
    @Transactional
    public RichiestaScambio confermaCompletamento(Long id, Utente richiedente) {
        RichiestaScambio richiesta = getRichiestaById(id);
        checkRichiedente(richiesta, richiedente);
        checkStato(richiesta, RichiestaScambio.Stato.ACCETTATA);

        Double ore = richiesta.getOreRichieste();
        if (richiedente.getSaldoOre() < ore) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Saldo insufficiente per confermare lo scambio");
        }
        Utente offerente = richiesta.getOfferta().getOfferente();

        // Scala ore al richiedente
        richiedente.setSaldoOre(richiedente.getSaldoOre() - ore);
        utenteRepo.save(richiedente);

        // Accredita all'offerente
        offerente.setSaldoOre(offerente.getSaldoOre() + ore);
        utenteRepo.save(offerente);

        // Registra transazioni
        salvaTransazione(richiedente, ore, TransazioneOre.Tipo.DEBITO,
                "Pagamento servizio: " + richiesta.getOfferta().getTitolo());
        salvaTransazione(offerente, ore, TransazioneOre.Tipo.CREDITO,
                "Incasso servizio: " + richiesta.getOfferta().getTitolo());

        richiesta.setStato(RichiestaScambio.Stato.COMPLETATA);
        return richiestaRepo.save(richiesta);
    }

    public List<TransazioneOre> getStorico(Utente utente) {
        return transazioneRepo.findByUtenteOrderByTimestampDesc(utente);
    }

    public boolean hasRecensione(RichiestaScambio richiesta) {
        return recensioneRepo.existsByRichiesta(richiesta);
    }

    /** Lascia una recensione su uno scambio completato. */
    @Transactional
    public Recensione creaRecensione(Long richiestaId, Utente autore, Integer voto, String commento) {
        RichiestaScambio richiesta = getRichiestaById(richiestaId);
        checkRichiedente(richiesta, autore);
        checkStato(richiesta, RichiestaScambio.Stato.COMPLETATA);

        if (recensioneRepo.existsByRichiesta(richiesta)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Recensione già presente");
        }
        if (voto < 1 || voto > 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Voto deve essere tra 1 e 5");
        }

        Recensione rec = new Recensione();
        rec.setAutore(autore);
        rec.setRichiesta(richiesta);
        rec.setVoto(voto);
        rec.setCommento(commento);
        return recensioneRepo.save(rec);
    }

    private RichiestaScambio getRichiestaById(Long id) {
        return richiestaRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Richiesta non trovata"));
    }

    private void checkOfferente(RichiestaScambio r, Utente offerente) {
        if (!r.getOfferta().getOfferente().getId().equals(offerente.getId())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Non sei l'offerente");
        }
    }

    private void checkRichiedente(RichiestaScambio r, Utente richiedente) {
        if (!r.getRichiedente().getId().equals(richiedente.getId())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Non sei il richiedente");
        }
    }

    private void checkStato(RichiestaScambio r, RichiestaScambio.Stato atteso) {
        if (r.getStato() != atteso) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Stato non valido: atteso " + atteso + ", trovato " + r.getStato());
        }
    }

    private void salvaTransazione(Utente utente, Double ore, TransazioneOre.Tipo tipo, String desc) {
        TransazioneOre t = new TransazioneOre();
        t.setUtente(utente);
        t.setOre(ore);
        t.setTipo(tipo);
        t.setDescrizione(desc);
        transazioneRepo.save(t);
    }
}
