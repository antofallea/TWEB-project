package it.univr.oraperora.service;

import it.univr.oraperora.entity.Offerta;
import it.univr.oraperora.entity.Utente;
import it.univr.oraperora.repository.CategoriaRepository;
import it.univr.oraperora.repository.OffertaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class OffertaService {

    private final OffertaRepository offertaRepo;
    private final CategoriaRepository categoriaRepo;

    public OffertaService(OffertaRepository offertaRepo, CategoriaRepository categoriaRepo) {
        this.offertaRepo = offertaRepo;
        this.categoriaRepo = categoriaRepo;
    }

    /** Restituisce offerte attive, con filtro opzionale per categoria e/o parola chiave. */
    public List<Offerta> cerca(Long categoriaId, String keyword) {
        if (keyword != null && !keyword.isBlank()) {
            if (categoriaId != null) {
                return offertaRepo.searchByKeywordAndCategoria(keyword.trim(), categoriaId);
            }
            return offertaRepo.searchByKeyword(keyword.trim());
        }
        if (categoriaId != null) {
            return offertaRepo.findByCategoriaIdAndStatoOrderByCreatedAtDesc(categoriaId, Offerta.Stato.ATTIVA);
        }
        return offertaRepo.findByStatoOrderByCreatedAtDesc(Offerta.Stato.ATTIVA);
    }

    public Offerta getById(Long id) {
        return offertaRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Offerta non trovata"));
    }

    /** Pubblica una nuova offerta. */
    public Offerta pubblica(Utente offerente, Long categoriaId, String titolo, String descrizione, Double ore) {
        if (titolo == null || titolo.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Titolo obbligatorio");
        }
        if (ore == null || ore <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le ore devono essere maggiori di zero");
        }
        var categoria = categoriaRepo.findById(categoriaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoria non trovata"));

        Offerta offerta = new Offerta();
        offerta.setOfferente(offerente);
        offerta.setCategoria(categoria);
        offerta.setTitolo(titolo);
        offerta.setDescrizione(descrizione);
        offerta.setOreStimate(ore);
        offerta.setStato(Offerta.Stato.ATTIVA);
        return offertaRepo.save(offerta);
    }

    /** Rimuove un'offerta (solo MODERATORE). */
    public void rimuovi(Long id) {
        Offerta offerta = getById(id);
        offerta.setStato(Offerta.Stato.RIMOSSA);
        offertaRepo.save(offerta);
    }
}
