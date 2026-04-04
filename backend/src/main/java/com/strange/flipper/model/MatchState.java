package com.strange.flipper.model;

public enum MatchState {
    SETUP,                 // Wird in UI konfiguriert
    WAITING_FOR_HARDWARE,  // UI wartet auf RasPi
    CONFLICT,              // Hardware und UI Setup weichen voneinander ab
    RUNNING,               // Hardware spielt
    FINISHED               // Hardware meldet Spielende
}
