package it.univr.oraperora.controller;

import it.univr.oraperora.entity.Offerta;
import it.univr.oraperora.entity.Utente;
import it.univr.oraperora.service.AuthService;
import it.univr.oraperora.service.OffertaService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/offerte")
public class OffertaController {

    private final OffertaService offertaService;
    private final AuthService authService;

    public OffertaController(OffertaService offertaService, AuthService authService) {
        this.offertaService = offertaService;
        this.authService = authService;
    }

    /**
     * GET /api/offerte?categoria={id}&search={keyword}
     * Restituisce le offerte attive con filtri opzionali.
     */
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAll(
            @RequestParam(required = false) Long categoria,
            @RequestParam(required = false) String search,
            HttpSession session) {
        authService.currentUser(session); // verifica login
        List<Offerta> offerte = offertaService.cerca(categoria, search);
        return ResponseEntity.ok(offerte.stream().map(this::toDto).toList());
    }

    /** GET /api/offerte/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Long id, HttpSession session) {
        authService.currentUser(session);
        return ResponseEntity.ok(toDto(offertaService.getById(id)));
    }

    /**
     * POST /api/offerte
     * Body: { "categoriaId": 1, "titolo": "...", "descrizione": "...", "oreStimate": 2.0 }
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Map<String, Object> body,
                                                       HttpSession session) {
        Utente utente = authService.currentUser(session);
        if (utente.getRuolo() != Utente.Ruolo.MEMBRO) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        if (body.get("categoriaId") == null || body.get("titolo") == null || body.get("oreStimate") == null) {
            return ResponseEntity.badRequest().build();
        }
        Long catId = Long.valueOf(body.get("categoriaId").toString());
        String titolo = (String) body.get("titolo");
        String descrizione = body.get("descrizione") != null ? (String) body.get("descrizione") : "";
        Double ore = Double.valueOf(body.get("oreStimate").toString());
        Offerta offerta = offertaService.pubblica(utente, catId, titolo, descrizione, ore);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(offerta));
    }

    /**
     * DELETE /api/offerte/{id}  (solo MODERATORE)
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> remove(@PathVariable Long id, HttpSession session) {
        Utente utente = authService.currentUser(session);
        if (utente.getRuolo() != Utente.Ruolo.MODERATORE) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        offertaService.rimuovi(id);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> toDto(Offerta o) {
        return Map.of(
                "id", o.getId(),
                "titolo", o.getTitolo(),
                "descrizione", o.getDescrizione() != null ? o.getDescrizione() : "",
                "oreStimate", o.getOreStimate(),
                "stato", o.getStato().name(),
                "createdAt", o.getCreatedAt().toString(),
                "offerenteId", o.getOfferente().getId(),
                "offerenteNome", o.getOfferente().getNomeCompleto(),
                "categoriaId", o.getCategoria().getId(),
                "categoriaNome", o.getCategoria().getNome()
        );
    }
}
