package it.univr.oraperora.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "richieste_scambio")
public class RichiestaScambio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Double oreRichieste;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Stato stato = Stato.IN_ATTESA;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "richiedente_id", nullable = false)
    private Utente richiedente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "offerta_id", nullable = false)
    private Offerta offerta;

    public enum Stato { IN_ATTESA, ACCETTATA, RIFIUTATA, RITIRATA, COMPLETATA }

    public RichiestaScambio() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Double getOreRichieste() { return oreRichieste; }
    public void setOreRichieste(Double oreRichieste) { this.oreRichieste = oreRichieste; }

    public Stato getStato() { return stato; }
    public void setStato(Stato stato) { this.stato = stato; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public Utente getRichiedente() { return richiedente; }
    public void setRichiedente(Utente richiedente) { this.richiedente = richiedente; }

    public Offerta getOfferta() { return offerta; }
    public void setOfferta(Offerta offerta) { this.offerta = offerta; }
}
