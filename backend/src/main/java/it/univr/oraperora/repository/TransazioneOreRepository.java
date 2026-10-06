package it.univr.oraperora.repository;

import it.univr.oraperora.entity.TransazioneOre;
import it.univr.oraperora.entity.Utente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransazioneOreRepository extends JpaRepository<TransazioneOre, Long> {
    List<TransazioneOre> findByUtenteOrderByTimestampDesc(Utente utente);
}
