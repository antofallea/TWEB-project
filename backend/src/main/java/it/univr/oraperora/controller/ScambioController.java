package it.univr.oraperora.controller;

import it.univr.oraperora.entity.RichiestaScambio;
import it.univr.oraperora.entity.Recensione;
import it.univr.oraperora.entity.TransazioneOre;
import it.univr.oraperora.entity.Utente;
import it.univr.oraperora.service.AuthService;
import it.univr.oraperora.service.ScambioService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/scambi")
public class ScambioController {

    private final ScambioService scambioService;
    private final AuthService authService;

    public ScambioController(ScambioService scambioService, AuthService authService) {
        this.scambioService = scambioService;
        this.authService = authService;
    }

    /** GET /api/scambi/richieste/ricevute */
    @GetMapping("/richieste/ricevute")
    public ResponseEntity<List<Map<String, Object>>> getRicevute(HttpSession session) {
        Utente utente = authService.currentUser(session);
        return ResponseEntity.ok(scambioService.getRicevute(utente).stream().map(this::toDto).toList());
    }

    /** GET /api/scambi/richieste/inviate */
    @GetMapping("/richieste/inviate")
    public ResponseEntity<List<Map<String, Object>>> getInviate(HttpSession session) {
        Utente utente = authService.currentUser(session);
        return ResponseEntity.ok(scambioService.getInviate(utente).stream().map(this::toDto).toList());
    }

    /**
     * POST /api/scambi/richieste
     * Body: { "offertaId": 1, "oreRichieste": 2.0 }
     */
    @PostMapping("/richieste")
    public ResponseEntity<Map<String, Object>> creaRichiesta(@RequestBody Map<String, Object> body,
                                                              HttpSession session) {
        Utente utente = authService.currentUser(session);
        if (body.get("offertaId") == null || body.get("oreRichieste") == null) {
            return ResponseEntity.badRequest().build();
        }
        Long offertaId = Long.valueOf(body.get("offertaId").toString());
        Double ore = Double.valueOf(body.get("oreRichieste").toString());
        RichiestaScambio r = scambioService.creaRichiesta(utente, offertaId, ore);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(r));
    }

    /** PATCH /api/scambi/richieste/{id}/accetta */
    @PatchMapping("/richieste/{id}/accetta")
    public ResponseEntity<Map<String, Object>> accetta(@PathVariable Long id, HttpSession session) {
        Utente utente = authService.currentUser(session);
        return ResponseEntity.ok(toDto(scambioService.accetta(id, utente)));
    }

    /** PATCH /api/scambi/richieste/{id}/rifiuta */
    @PatchMapping("/richieste/{id}/rifiuta")
    public ResponseEntity<Map<String, Object>> rifiuta(@PathVariable Long id, HttpSession session) {
        Utente utente = authService.currentUser(session);
        return ResponseEntity.ok(toDto(scambioService.rifiuta(id, utente)));
    }

    /** PATCH /api/scambi/richieste/{id}/ritira */
    @PatchMapping("/richieste/{id}/ritira")
    public ResponseEntity<Map<String, Object>> ritira(@PathVariable Long id, HttpSession session) {
        Utente utente = authService.currentUser(session);
        return ResponseEntity.ok(toDto(scambioService.ritira(id, utente)));
    }

    /** PATCH /api/scambi/richieste/{id}/conferma */
    @PatchMapping("/richieste/{id}/conferma")
    public ResponseEntity<Map<String, Object>> conferma(@PathVariable Long id, HttpSession session) {
        Utente utente = authService.currentUser(session);
        return ResponseEntity.ok(toDto(scambioService.confermaCompletamento(id, utente)));
    }

    /** GET /api/scambi/storico */
    @GetMapping("/storico")
    public ResponseEntity<List<Map<String, Object>>> getStorico(HttpSession session) {
        Utente utente = authService.currentUser(session);
        List<TransazioneOre> storico = scambioService.getStorico(utente);
        return ResponseEntity.ok(storico.stream().map(t -> Map.<String, Object>of(
                "id", t.getId(),
                "ore", t.getOre(),
                "tipo", t.getTipo().name(),
                "descrizione", t.getDescrizione() != null ? t.getDescrizione() : "",
                "timestamp", t.getTimestamp().toString()
        )).toList());
    }

    /**
     * POST /api/scambi/richieste/{id}/recensione
     * Body: { "voto": 5, "commento": "..." }
     */
    @PostMapping("/richieste/{id}/recensione")
    public ResponseEntity<Map<String, Object>> creaRecensione(@PathVariable Long id,
                                                               @RequestBody Map<String, Object> body,
                                                               HttpSession session) {
        Utente utente = authService.currentUser(session);
        if (body.get("voto") == null) {
            return ResponseEntity.badRequest().build();
        }
        Integer voto = Integer.valueOf(body.get("voto").toString());
        String commento = (String) body.getOrDefault("commento", "");
        Recensione rec = scambioService.creaRecensione(id, utente, voto, commento);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "id", rec.getId(),
                "voto", rec.getVoto(),
                "commento", rec.getCommento() != null ? rec.getCommento() : "",
                "createdAt", rec.getCreatedAt().toString()
        ));
    }

    private Map<String, Object> toDto(RichiestaScambio r) {
        return Map.of(
                "id", r.getId(),
                "oreRichieste", r.getOreRichieste(),
                "stato", r.getStato().name(),
                "createdAt", r.getCreatedAt().toString(),
                "richiedenteId", r.getRichiedente().getId(),
                "richiedenteNome", r.getRichiedente().getNomeCompleto(),
                "offertaId", r.getOfferta().getId(),
                "offertaTitolo", r.getOfferta().getTitolo(),
                "recensita", scambioService.hasRecensione(r)
        );
    }
}
