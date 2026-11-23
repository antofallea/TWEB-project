package it.univr.oraperora.controller;

import it.univr.oraperora.entity.Categoria;
import it.univr.oraperora.entity.Segnalazione;
import it.univr.oraperora.entity.Utente;
import it.univr.oraperora.service.AuthService;
import it.univr.oraperora.service.ModerazioneService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ModerazioneController {

    private final ModerazioneService moderazioneService;
    private final AuthService authService;

    public ModerazioneController(ModerazioneService moderazioneService, AuthService authService) {
        this.moderazioneService = moderazioneService;
        this.authService = authService;
    }

    // ── Segnalazioni ──────────────────────────────────────────────────────────

    /**
     * GET /api/segnalazioni?stato=APERTA
     * Solo MODERATORE può vedere tutte le segnalazioni.
     */
    @GetMapping("/segnalazioni")
    public ResponseEntity<List<Map<String, Object>>> getSegnalazioni(
            @RequestParam(required = false) String stato,
            HttpSession session) {
        Utente utente = authService.currentUser(session);
        if (utente.getRuolo() != Utente.Ruolo.MODERATORE) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(moderazioneService.getSegnalazioni(stato)
                .stream().map(this::segnalazioneToDto).toList());
    }

    /**
     * POST /api/segnalazioni  (solo MEMBRO)
     * Body: { "motivo": "...", "offertaId": 1 }   oppure  { "motivo": "...", "utenteOggettoId": 3 }
     */
    @PostMapping("/segnalazioni")
    public ResponseEntity<Map<String, Object>> creaSegnalazione(@RequestBody Map<String, Object> body,
                                                                 HttpSession session) {
        Utente utente = authService.currentUser(session);
        if (utente.getRuolo() != Utente.Ruolo.MEMBRO) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String motivo = (String) body.get("motivo");
        if (motivo == null || motivo.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        Long offertaId = body.get("offertaId") != null
                ? Long.valueOf(body.get("offertaId").toString()) : null;
        Long utenteOggettoId = body.get("utenteOggettoId") != null
                ? Long.valueOf(body.get("utenteOggettoId").toString()) : null;
        Segnalazione s = moderazioneService.segnala(utente, motivo, offertaId, utenteOggettoId);
        return ResponseEntity.status(HttpStatus.CREATED).body(segnalazioneToDto(s));
    }

    /** PATCH /api/segnalazioni/{id}/archivia  (solo MODERATORE) */
    @PatchMapping("/segnalazioni/{id}/archivia")
    public ResponseEntity<Map<String, Object>> archiviaSegnalazione(@PathVariable Long id,
                                                                      HttpSession session) {
        requireModeratore(session);
        return ResponseEntity.ok(segnalazioneToDto(moderazioneService.archiviaSegnalazione(id)));
    }

    // ── Gestione utenti ───────────────────────────────────────────────────────

    /** PATCH /api/utenti/{id}/sospendi */
    @PatchMapping("/utenti/{id}/sospendi")
    public ResponseEntity<?> sospendi(@PathVariable Long id, HttpSession session) {
        requireModeratore(session);
        Utente u = moderazioneService.sospendiUtente(id);
        return ResponseEntity.ok(Map.of("id", u.getId(), "attivo", u.getAttivo()));
    }

    /** PATCH /api/utenti/{id}/riattiva */
    @PatchMapping("/utenti/{id}/riattiva")
    public ResponseEntity<?> riattiva(@PathVariable Long id, HttpSession session) {
        requireModeratore(session);
        Utente u = moderazioneService.riattivaUtente(id);
        return ResponseEntity.ok(Map.of("id", u.getId(), "attivo", u.getAttivo()));
    }

    // ── Categorie ─────────────────────────────────────────────────────────────

    /** GET /api/categorie */
    @GetMapping("/categorie")
    public ResponseEntity<List<Map<String, Object>>> getCategorie(HttpSession session) {
        authService.currentUser(session);
        return ResponseEntity.ok(moderazioneService.getCategorie()
                .stream().map(c -> Map.<String, Object>of(
                        "id", c.getId(),
                        "nome", c.getNome(),
                        "descrizione", c.getDescrizione() != null ? c.getDescrizione() : ""))
                .toList());
    }

    /**
     * POST /api/categorie  (solo MODERATORE)
     * Body: { "nome": "...", "descrizione": "..." }
     */
    @PostMapping("/categorie")
    public ResponseEntity<Map<String, Object>> creaCategoria(@RequestBody Map<String, String> body,
                                                              HttpSession session) {
        requireModeratore(session);
        if (body.get("nome") == null || body.get("nome").isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        Categoria c = moderazioneService.creaCategoria(body.get("nome"), body.get("descrizione"));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "id", c.getId(), "nome", c.getNome(),
                "descrizione", c.getDescrizione() != null ? c.getDescrizione() : ""));
    }

    /** DELETE /api/categorie/{id}  (solo MODERATORE) */
    @DeleteMapping("/categorie/{id}")
    public ResponseEntity<?> eliminaCategoria(@PathVariable Long id, HttpSession session) {
        requireModeratore(session);
        moderazioneService.eliminaCategoria(id);
        return ResponseEntity.noContent().build();
    }

    // ── helpers ───────────────────────────────────────────────────────────────

    private void requireModeratore(HttpSession session) {
        Utente utente = authService.currentUser(session);
        if (utente.getRuolo() != Utente.Ruolo.MODERATORE) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Accesso riservato al moderatore");
        }
    }

    private Map<String, Object> segnalazioneToDto(Segnalazione s) {
        return Map.of(
                "id", s.getId(),
                "motivo", s.getMotivo(),
                "stato", s.getStato().name(),
                "createdAt", s.getCreatedAt().toString(),
                "segnalanteNome", s.getSegnalante().getNomeCompleto(),
                "offertaId", s.getOffertaOggetto() != null ? s.getOffertaOggetto().getId() : "",
                "utenteOggettoId", s.getUtenteOggetto() != null ? s.getUtenteOggetto().getId() : ""
        );
    }
}
