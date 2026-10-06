package it.univr.oraperora.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "segnalazioni")
public class Segnalazione {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 1000)
    private String motivo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Stato stato = Stato.APERTA;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "segnalante_id", nullable = false)
    private Utente segnalante;

    /** L'offerta oggetto della segnalazione (nullable: si segnala offerta OPPURE utente). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "offerta_oggetto_id")
    private Offerta offertaOggetto;

    /** L'utente oggetto della segnalazione (nullable). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utente_oggetto_id")
    private Utente utenteOggetto;

    public enum Stato { APERTA, ARCHIVIATA, INTERVENUTA }

    public Segnalazione() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getMotivo() { return motivo; }
    public void setMotivo(String motivo) { this.motivo = motivo; }

    public Stato getStato() { return stato; }
    public void setStato(Stato stato) { this.stato = stato; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public Utente getSegnalante() { return segnalante; }
    public void setSegnalante(Utente segnalante) { this.segnalante = segnalante; }

    public Offerta getOffertaOggetto() { return offertaOggetto; }
    public void setOffertaOggetto(Offerta offertaOggetto) { this.offertaOggetto = offertaOggetto; }

    public Utente getUtenteOggetto() { return utenteOggetto; }
    public void setUtenteOggetto(Utente utenteOggetto) { this.utenteOggetto = utenteOggetto; }
}
