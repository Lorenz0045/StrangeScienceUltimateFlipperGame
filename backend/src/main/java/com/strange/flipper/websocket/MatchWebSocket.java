package com.strange.flipper.websocket;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.websocket.OnClose;
import jakarta.websocket.OnOpen;
import jakarta.websocket.Session;
import jakarta.websocket.server.ServerEndpoint;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArraySet;

@ServerEndpoint("/api/ws/match-updates")
@ApplicationScoped
public class MatchWebSocket {
    
    // Thread-safe Set für alle verbundenen Frontend-Clients
    private final Set<Session> sessions = new CopyOnWriteArraySet<>();

    @OnOpen
    public void onOpen(Session session) {
        sessions.add(session);
    }

    @OnClose
    public void onClose(Session session) {
        sessions.remove(session);
    }

    // Wird vom REST Resource aufgerufen, sobald sich in der DB etwas ändert
    public void notifyClients() {
        sessions.forEach(session -> {
            session.getAsyncRemote().sendText("UPDATE");
        });
    }
}