package com.strange.flipper.model;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.CascadeType;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;

@Entity
public class Match extends PanacheEntity {
    public LocalDateTime startTime;
    public LocalDateTime endTime;
    
    // UI Setup: Wie viele Spieler wurden gewählt
    public int expectedPlayers;
    
    // Hardware: Wie viele hat der Automat tatsächlich erkannt
    public int detectedHardwarePlayers;
    
    @Enumerated(EnumType.STRING)
    public MatchState status;
    
    @OneToMany(mappedBy = "match", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("playOrder ASC")
    public List<MatchPlayer> players = new ArrayList<>();
    
    @ManyToOne
    @JoinColumn(name = "winner_id")
    public Player winner;
    
    public long winningScore;
}
