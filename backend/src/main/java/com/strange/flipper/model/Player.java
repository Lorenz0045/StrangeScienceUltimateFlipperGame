package com.strange.flipper.model;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Entity;

@Entity
public class Player extends PanacheEntity {
    public String name;
    public String avatarColor;
    
    // Für Quarkus Panache wird id automatisch geerbt
}
