package com.strange.flipper.model;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.time.LocalDateTime;

@Entity
public class Match extends PanacheEntity {
    public LocalDateTime startTime;
    public LocalDateTime endTime;
    public int totalPlayers;
    public String status; // z.B. "RUNNING", "FINISHED"
    
    @ManyToOne
    @JoinColumn(name = "winner_id")
    public Player winner;
    
    public long winningScore;
}
