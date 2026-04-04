package com.strange.flipper.resource;

import java.time.LocalDateTime;

import com.strange.flipper.model.Match;
import com.strange.flipper.model.MatchPlayer;
import com.strange.flipper.model.MatchRound;
import com.strange.flipper.model.MatchState;
import com.strange.flipper.websocket.MatchWebSocket;

import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/api/matches/{id}/hardware")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class HardwareResource {

    @Inject
    MatchWebSocket matchWebSocket;

    public static class HardwareStartRequest {
        public int detectedPlayers;
    }

    public static class HardwareRoundEndRequest {
        public long score;
    }

    @POST
    @Path("/start")
    @Transactional
    public Response hardwareStart(@PathParam("id") Long id, HardwareStartRequest req) {
        Match match = Match.findById(id);
        if (match == null) {
            return Response.status(404).entity("Match not found").build();
        }

        match.detectedHardwarePlayers = req.detectedPlayers;

        if (match.detectedHardwarePlayers != match.expectedPlayers) {
            match.status = MatchState.CONFLICT;
            match.persist();
            matchWebSocket.notifyClients();
            return Response.status(Response.Status.CONFLICT).entity(match).build();
        } else {
            match.status = MatchState.RUNNING;
            match.persist();
            matchWebSocket.notifyClients();
            return Response.ok(match).build();
        }
    }

    @POST
    @Path("/round/start")
    @Transactional
    public Match hardwareRoundStart(@PathParam("id") Long id) {
        Match match = Match.findById(id);
        if (match == null) {
            throw new NotFoundException();
        }

        MatchRound round = new MatchRound();
        round.match = match;
        
        long existingRounds = MatchRound.count("match", match);
        int currentPlayerIndex = (int) (existingRounds % match.expectedPlayers); 

        if (currentPlayerIndex < match.players.size()) {
            round.player = match.players.get(currentPlayerIndex).player;
        }
        
        round.roundIndex = (int) existingRounds + 1;
        round.startTime = LocalDateTime.now();
        round.persist();
        
        matchWebSocket.notifyClients();
        return match;
    }

    @POST
    @Path("/round/end")
    @Transactional
    public Match hardwareRoundEnd(@PathParam("id") Long id, HardwareRoundEndRequest req) {
        Match match = Match.findById(id);
        if (match == null) {
            throw new NotFoundException();
        }

        MatchRound round = MatchRound.find("match = ?1 order by startTime desc", match).firstResult();
        if (round != null) {
            MatchPlayer mp = MatchPlayer.find("match = ?1 and player = ?2", match, round.player).firstResult();
            if (mp != null) {
                long previousScore = mp.finalScore;
                long roundNetScore = req.score - previousScore;
                
                round.currentScore = roundNetScore;
                round.endTime = LocalDateTime.now();
                round.persist();

                mp.finalScore = req.score;
                mp.persist();
            }
        }
        matchWebSocket.notifyClients();
        return match;
    }
}