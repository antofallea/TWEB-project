package it.univr.oraperora.repository;

import it.univr.oraperora.entity.RichiestaScambio;
import it.univr.oraperora.entity.Utente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RichiestaScambioRepository extends JpaRepository<RichiestaScambio, Long> {

    /** Richieste inviate dall'utente (come richiedente). */
    List<RichiestaScambio> findByRichiedenteOrderByCreatedAtDesc(Utente richiedente);

    /** Richieste ricevute dall'utente (sulle proprie offerte). */
    @Query("SELECT r FROM RichiestaScambio r WHERE r.offerta.offerente = :offerente ORDER BY r.createdAt DESC")
    List<RichiestaScambio> findRicevuteByOfferente(@Param("offerente") Utente offerente);
}
