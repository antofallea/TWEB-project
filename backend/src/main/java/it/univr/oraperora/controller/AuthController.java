package it.univr.oraperora.controller;

import it.univr.oraperora.entity.Utente;
import it.univr.oraperora.service.AuthService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /** POST /api/auth/login  { "username": "...", "password": "..." } */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body, HttpSession session) {
        String username = body.get("username");
        String password = body.get("password");
        Utente utente = authService.authenticate(username, password);
        authService.saveInSession(session, utente);
        return ResponseEntity.ok(toDto(utente));
    }

    /** POST /api/auth/logout */
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        authService.clearSession(session);
        return ResponseEntity.ok(Map.of("message", "Logout effettuato"));
    }

    /** GET /api/auth/me — restituisce l'utente corrente */
    @GetMapping("/me")
    public ResponseEntity<?> me(HttpSession session) {
        Utente utente = authService.currentUser(session);
        return ResponseEntity.ok(toDto(utente));
    }

    private Map<String, Object> toDto(Utente u) {
        return Map.of(
                "id", u.getId(),
                "username", u.getUsername(),
                "nomeCompleto", u.getNomeCompleto(),
                "ruolo", u.getRuolo().name(),
                "saldoOre", u.getSaldoOre(),
                "attivo", u.getAttivo()
        );
    }
}
