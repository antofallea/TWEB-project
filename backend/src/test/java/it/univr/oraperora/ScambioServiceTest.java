package it.univr.oraperora;

import it.univr.oraperora.entity.Offerta;
import it.univr.oraperora.entity.Recensione;
import it.univr.oraperora.entity.RichiestaScambio;
import it.univr.oraperora.entity.TransazioneOre;
import it.univr.oraperora.entity.Utente;
import it.univr.oraperora.repository.OffertaRepository;
import it.univr.oraperora.repository.UtenteRepository;
import it.univr.oraperora.service.AuthService;
import it.univr.oraperora.service.ScambioService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("h2")
@Transactional
class ScambioServiceTest {

    @Autowired
    private ScambioService scambioService;

    @Autowired
    private AuthService authService;

    @Autowired
    private UtenteRepository utenteRepo;

    @Autowired
    private OffertaRepository offertaRepo;

    @Test
    void seedUsersAuthenticateAndRejectBadCredentials() {
        Utente alice = authService.authenticate("alice", "alice123");
        assertEquals("alice", alice.getUsername());
        assertEquals(Utente.Ruolo.MEMBRO, alice.getRuolo());

        assertThrows(ResponseStatusException.class,
                () -> authService.authenticate("alice", "wrong-password"));
    }

    @Test
    void fullExchangeLifecycleTransfersHoursAndAllowsReview() {
        Utente alice = utenteRepo.findByUsername("alice").orElseThrow();
        Utente bob = utenteRepo.findByUsername("bob").orElseThrow();
        Offerta offertaBob = offertaRepo.findAll().stream()
                .filter(o -> o.getOfferente().getId().equals(bob.getId()))
                .findFirst()
                .orElseThrow();

        double aliceBefore = alice.getSaldoOre();
        double bobBefore = bob.getSaldoOre();

        RichiestaScambio req = scambioService.creaRichiesta(alice, offertaBob.getId(), 2.0);
        assertEquals(RichiestaScambio.Stato.IN_ATTESA, req.getStato());

        RichiestaScambio accepted = scambioService.accetta(req.getId(), bob);
        assertEquals(RichiestaScambio.Stato.ACCETTATA, accepted.getStato());

        RichiestaScambio completed = scambioService.confermaCompletamento(req.getId(), alice);
        assertEquals(RichiestaScambio.Stato.COMPLETATA, completed.getStato());

        Utente aliceAfter = utenteRepo.findById(alice.getId()).orElseThrow();
        Utente bobAfter = utenteRepo.findById(bob.getId()).orElseThrow();
        assertEquals(aliceBefore - 2.0, aliceAfter.getSaldoOre(), 1e-6);
        assertEquals(bobBefore + 2.0, bobAfter.getSaldoOre(), 1e-6);

        List<TransazioneOre> aliceTx = scambioService.getStorico(aliceAfter);
        assertTrue(aliceTx.stream().anyMatch(t -> t.getTipo() == TransazioneOre.Tipo.DEBITO && t.getOre() == 2.0));

        Recensione review = scambioService.creaRecensione(completed.getId(), aliceAfter, 5, "Ottimo supporto!");
        assertEquals(5, review.getVoto());
        assertTrue(scambioService.hasRecensione(completed));
    }

    @Test
    void rejectsSelfRequestAndInsufficientBalance() {
        Utente alice = utenteRepo.findByUsername("alice").orElseThrow();
        Utente bob = utenteRepo.findByUsername("bob").orElseThrow();
        Offerta offertaAlice = offertaRepo.findAll().stream()
                .filter(o -> o.getOfferente().getId().equals(alice.getId()))
                .findFirst()
                .orElseThrow();
        Offerta offertaBob = offertaRepo.findAll().stream()
                .filter(o -> o.getOfferente().getId().equals(bob.getId()))
                .findFirst()
                .orElseThrow();

        assertThrows(ResponseStatusException.class,
                () -> scambioService.creaRichiesta(alice, offertaAlice.getId(), 1.0));
        assertThrows(ResponseStatusException.class,
                () -> scambioService.creaRichiesta(alice, offertaBob.getId(), 99.0));
    }
}
