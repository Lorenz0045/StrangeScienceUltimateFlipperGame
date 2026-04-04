package com.strange.flipper.model;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
public class MatchPlayer extends PanacheEntity {
    
    @ManyToOne
    @JoinColumn(name = "match_id")
    @JsonIgnore // Wichtig, um unendliche Rekursion beim Serialisieren zu vermeiden
    public Match match;
    
    @ManyToOne
    @JoinColumn(name = "player_id")
    public Player player;
    
    // Welcher Spieler ist als Erstes (1), Zweites (2) etc. am Zug
    public int playOrder;
    
    // Der aggregierte Endstand dieses Spielers am Ende des Matches
    public long finalScore;
}
