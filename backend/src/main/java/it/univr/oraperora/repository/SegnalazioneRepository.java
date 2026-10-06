package it.univr.oraperora.repository;

import it.univr.oraperora.entity.Segnalazione;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SegnalazioneRepository extends JpaRepository<Segnalazione, Long> {
    List<Segnalazione> findByStatoOrderByCreatedAtDesc(Segnalazione.Stato stato);
    List<Segnalazione> findAllByOrderByCreatedAtDesc();
}
