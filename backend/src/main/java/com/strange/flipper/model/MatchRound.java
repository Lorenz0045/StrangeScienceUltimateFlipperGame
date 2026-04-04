package com.strange.flipper.model;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.time.LocalDateTime;

@Entity
public class MatchRound extends PanacheEntity {
    
    @ManyToOne
    @JoinColumn(name = "match_id")
    public Match match;
    
    @ManyToOne
    @JoinColumn(name = "player_id")
    public Player player;
    
    public int roundIndex; // z.B. 1 für Kugel 1
    
    public LocalDateTime startTime;
    public LocalDateTime endTime;
    
    // Der Punktestand am Ende genau dieser Runde
    public long currentScore;
}
