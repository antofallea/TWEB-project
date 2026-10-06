package it.univr.oraperora.repository;

import it.univr.oraperora.entity.Recensione;
import it.univr.oraperora.entity.RichiestaScambio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RecensioneRepository extends JpaRepository<Recensione, Long> {
    Optional<Recensione> findByRichiesta(RichiestaScambio richiesta);
    boolean existsByRichiesta(RichiestaScambio richiesta);
}
