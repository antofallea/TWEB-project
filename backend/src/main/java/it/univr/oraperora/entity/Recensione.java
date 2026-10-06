package it.univr.oraperora.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "recensioni")
public class Recensione {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Voto da 1 a 5. */
    @Column(nullable = false)
    private Integer voto;

    @Column(length = 1000)
    private String commento;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "autore_id", nullable = false)
    private Utente autore;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "richiesta_id", nullable = false, unique = true)
    private RichiestaScambio richiesta;

    public Recensione() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getVoto() { return voto; }
    public void setVoto(Integer voto) { this.voto = voto; }

    public String getCommento() { return commento; }
    public void setCommento(String commento) { this.commento = commento; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public Utente getAutore() { return autore; }
    public void setAutore(Utente autore) { this.autore = autore; }

    public RichiestaScambio getRichiesta() { return richiesta; }
    public void setRichiesta(RichiestaScambio richiesta) { this.richiesta = richiesta; }
}
