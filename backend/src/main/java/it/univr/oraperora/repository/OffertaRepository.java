package it.univr.oraperora.repository;

import it.univr.oraperora.entity.Offerta;
import it.univr.oraperora.entity.Utente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OffertaRepository extends JpaRepository<Offerta, Long> {

    List<Offerta> findByStatoOrderByCreatedAtDesc(Offerta.Stato stato);

    List<Offerta> findByCategoriaIdAndStatoOrderByCreatedAtDesc(Long categoriaId, Offerta.Stato stato);

    @Query("SELECT o FROM Offerta o WHERE o.stato = 'ATTIVA' AND " +
           "(LOWER(o.titolo) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(o.descrizione) LIKE LOWER(CONCAT('%', :q, '%')))")
    List<Offerta> searchByKeyword(@Param("q") String keyword);

    @Query("SELECT o FROM Offerta o WHERE o.stato = 'ATTIVA' AND o.categoria.id = :catId AND " +
           "(LOWER(o.titolo) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(o.descrizione) LIKE LOWER(CONCAT('%', :q, '%')))")
    List<Offerta> searchByKeywordAndCategoria(@Param("q") String keyword, @Param("catId") Long catId);

    boolean existsByCategoriaId(Long categoriaId);

    List<Offerta> findByOfferente(Utente offerente);
}
