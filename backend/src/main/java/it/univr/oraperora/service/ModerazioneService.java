package it.univr.oraperora.service;

import it.univr.oraperora.entity.Categoria;
import it.univr.oraperora.entity.Offerta;
import it.univr.oraperora.entity.Segnalazione;
import it.univr.oraperora.entity.Utente;
import it.univr.oraperora.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ModerazioneService {

    private final SegnalazioneRepository segnalazioneRepo;
    private final CategoriaRepository categoriaRepo;
    private final OffertaRepository offertaRepo;
    private final UtenteRepository utenteRepo;

    public ModerazioneService(SegnalazioneRepository segnalazioneRepo,
                              CategoriaRepository categoriaRepo,
                              OffertaRepository offertaRepo,
                              UtenteRepository utenteRepo) {
        this.segnalazioneRepo = segnalazioneRepo;
        this.categoriaRepo = categoriaRepo;
        this.offertaRepo = offertaRepo;
        this.utenteRepo = utenteRepo;
    }

    // ── Segnalazioni ──────────────────────────────────────────────────────────

    public List<Segnalazione> getSegnalazioni(String stato) {
        if (stato == null || stato.isBlank()) {
            return segnalazioneRepo.findAllByOrderByCreatedAtDesc();
        }
        try {
            Segnalazione.Stato statoEnum = Segnalazione.Stato.valueOf(stato.toUpperCase());
            return segnalazioneRepo.findByStatoOrderByCreatedAtDesc(statoEnum);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Stato non valido: " + stato);
        }
    }

    @Transactional
    public Segnalazione segnala(Utente segnalante, String motivo,
                                Long offertaId, Long utenteOggettoId) {
        if (offertaId == null && utenteOggettoId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Specificare almeno un oggetto della segnalazione");
        }

        Segnalazione s = new Segnalazione();
        s.setSegnalante(segnalante);
        s.setMotivo(motivo);

        if (offertaId != null) {
            Offerta offerta = offertaRepo.findById(offertaId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Offerta non trovata"));
            s.setOffertaOggetto(offerta);
        }
        if (utenteOggettoId != null) {
            Utente utenteOggetto = utenteRepo.findById(utenteOggettoId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utente non trovato"));
            s.setUtenteOggetto(utenteOggetto);
        }
        return segnalazioneRepo.save(s);
    }

    @Transactional
    public Segnalazione archiviaSegnalazione(Long id) {
        Segnalazione s = segnalazioneRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Segnalazione non trovata"));
        s.setStato(Segnalazione.Stato.ARCHIVIATA);
        return segnalazioneRepo.save(s);
    }

    // ── Gestione utenti ───────────────────────────────────────────────────────

    @Transactional
    public Utente sospendiUtente(Long id) {
        Utente utente = utenteRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utente non trovato"));
        utente.setAttivo(false);
        return utenteRepo.save(utente);
    }

    @Transactional
    public Utente riattivaUtente(Long id) {
        Utente utente = utenteRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utente non trovato"));
        utente.setAttivo(true);
        return utenteRepo.save(utente);
    }

    // ── Categorie ─────────────────────────────────────────────────────────────

    public List<Categoria> getCategorie() {
        return categoriaRepo.findAll();
    }

    @Transactional
    public Categoria creaCategoria(String nome, String descrizione) {
        if (categoriaRepo.existsByNome(nome)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categoria già esistente");
        }
        Categoria c = new Categoria();
        c.setNome(nome);
        c.setDescrizione(descrizione);
        return categoriaRepo.save(c);
    }

    @Transactional
    public void eliminaCategoria(Long id) {
        if (!categoriaRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoria non trovata");
        }
        if (offertaRepo.existsByCategoriaId(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Impossibile eliminare: esistono offerte attive in questa categoria");
        }
        categoriaRepo.deleteById(id);
    }
}
