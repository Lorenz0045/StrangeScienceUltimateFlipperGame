package com.strange.flipper.model;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;

@Entity
public class Player extends PanacheEntity {
    public String name;
    public String avatarColor;
    
    @Column(length = 255)
    public String avatarConfig; 
}