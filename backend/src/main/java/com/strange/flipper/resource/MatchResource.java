package com.strange.flipper.resource;

import java.time.LocalDateTime;
import java.util.List;

import com.strange.flipper.model.Match;
import com.strange.flipper.model.MatchPlayer;
import com.strange.flipper.model.MatchState;
import com.strange.flipper.model.Player;
import com.strange.flipper.websocket.MatchWebSocket;

import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("/api/matches")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class MatchResource {

    @Inject
    MatchWebSocket matchWebSocket;

    public static class SetupRequest {
        public List<Long> playerIds; 
    }

    @GET
    public List<Match> getMatches() {
        return Match.listAll();
    }

    @GET
    @Path("/current")
    public Match getCurrentMatch() {
        return (Match) Match.find("status in (?1, ?2, ?3, ?4)", 
                MatchState.SETUP, MatchState.WAITING_FOR_HARDWARE,
                MatchState.CONFLICT, MatchState.RUNNING).firstResultOptional().orElse(null);
    }

    @POST
    @Path("/setup")
    @Transactional
    public Match setupMatch(SetupRequest request) {
        // Alte offene Matches abbrechen
        Match.update("status = ?1 where status in (?2, ?3, ?4)",
                MatchState.FINISHED, MatchState.SETUP, MatchState.WAITING_FOR_HARDWARE, MatchState.CONFLICT);

        Match match = new Match();
        match.startTime = LocalDateTime.now();
        match.expectedPlayers = request.playerIds.size();
        match.status = MatchState.WAITING_FOR_HARDWARE;
        match.persist();

        int order = 1;
        for (Long pId : request.playerIds) {
            Player p = Player.findById(pId);
            if (p != null) {
                MatchPlayer mp = new MatchPlayer();
                mp.match = match;
                mp.player = p;
                mp.playOrder = order++;
                mp.persist();
                match.players.add(mp);
            }
        }
        matchWebSocket.notifyClients(); // UI über WebSocket benachrichtigen
        return match;
    }

    @POST
    @Path("/{id}/ui/resolve-conflict")
    @Transactional
    public Match resolveConflict(@PathParam("id") Long id) {
        Match match = Match.findById(id);
        if (match == null) {
            throw new NotFoundException("Match nicht gefunden");
        }
        match.status = MatchState.WAITING_FOR_HARDWARE;
        match.persist();
        
        matchWebSocket.notifyClients(); // UI über WebSocket benachrichtigen
        return match;
    }
}