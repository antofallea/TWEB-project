package it.univr.oraperora.service;

import it.univr.oraperora.entity.Utente;
import it.univr.oraperora.repository.UtenteRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private static final String SESSION_KEY = "utente_id";
    private final UtenteRepository utenteRepo;

    public AuthService(UtenteRepository utenteRepo) {
        this.utenteRepo = utenteRepo;
    }

    /** Verifica credenziali e restituisce l'utente autenticato. */
    public Utente authenticate(String username, String password) {
        Utente utente = utenteRepo.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenziali errate"));

        if (!utente.getAttivo()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account sospeso");
        }

        if (!utente.getPasswordHash().equals(password)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenziali errate");
        }

        return utente;
    }

    /** Recupera l'utente corrente dalla sessione HTTP. Lancia 401 se non loggato. */
    public Utente currentUser(HttpSession session) {
        Long id = (Long) session.getAttribute(SESSION_KEY);
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Non autenticato");
        }
        Utente utente = utenteRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Utente non trovato"));
        if (!utente.getAttivo()) {
            session.invalidate();
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account sospeso");
        }
        return utente;
    }

    public void saveInSession(HttpSession session, Utente utente) {
        session.setAttribute(SESSION_KEY, utente.getId());
    }

    public void clearSession(HttpSession session) {
        session.invalidate();
    }
}
