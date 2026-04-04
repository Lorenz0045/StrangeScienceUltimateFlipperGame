package com.strange.flipper.resource;

import com.strange.flipper.model.*;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;
import java.time.LocalDateTime;

@Path("/api")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class MatchResource {

    // --- DTOs ---
    public static class SetupRequest {
        public List<Long> playerIds; // Reihenfolge 1-4
    }

    public static class HardwareStartRequest {
        public int detectedPlayers;
    }

    public static class HardwareRoundEndRequest {
        public long score;
    }

    // --- PLAYERS ---
    @GET
    @Path("/players")
    public List<Player> getPlayers() {
        return Player.listAll();
    }

    @POST
    @Path("/players")
    @Transactional
    public Player addPlayer(Player player) {
        player.persist();
        return player;
    }

    // --- MATCH UI ---
    @GET
    @Path("/matches")
    public List<Match> getMatches() {
        return Match.listAll();
    }

    @GET
    @Path("/matches/current")
    public Match getCurrentMatch() {
        return (Match) Match.find("status in (?1, ?2, ?3, ?4)", MatchState.SETUP, MatchState.WAITING_FOR_HARDWARE,
                MatchState.CONFLICT, MatchState.RUNNING).firstResultOptional().orElse(null);
    }

    @POST
    @Path("/matches/setup")
    @Transactional
    public Match setupMatch(SetupRequest request) {
        // Abbruch existierender offener Matches (fuer Re-Setup)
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
        return match;
    }

    @POST
    @Path("/matches/{id}/ui/resolve-conflict")
    @Transactional
    public Match resolveConflict(@PathParam("id") Long id) {
        Match match = Match.findById(id);
        if (match == null)
            throw new NotFoundException();
        // UI überschreibt den Hardware State oder bestätigt ihn
        match.status = MatchState.WAITING_FOR_HARDWARE;
        match.persist();
        return match;
    }

    // --- MATCH HARDWARE (RASPI) ---
    @POST
    @Path("/matches/{id}/hardware/start")
    @Transactional
    public Response hardwareStart(@PathParam("id") Long id, HardwareStartRequest req) {
        Match match = Match.findById(id);
        if (match == null)
            return Response.status(404).entity("Match not found").build();

        match.detectedHardwarePlayers = req.detectedPlayers;

        if (match.detectedHardwarePlayers != match.expectedPlayers) {
            match.status = MatchState.CONFLICT;
            match.persist();
            // Pi bekommt 409 Conflict und muss warten
            return Response.status(Response.Status.CONFLICT).entity(match).build();
        } else {
            match.status = MatchState.RUNNING;
            match.persist();
            return Response.ok(match).build();
        }
    }

    @POST
    @Path("/matches/{id}/hardware/round/start")
    @Transactional
    public Match hardwareRoundStart(@PathParam("id") Long id) {
        Match match = Match.findById(id);
        if (match == null)
            throw new NotFoundException();

        MatchRound round = new MatchRound();
        round.match = match;
        // Finde aktiven Spieler anhand der Bisherigen Runden (rudimentäre Logik)
        long existingRounds = MatchRound.count("match", match);
        int currentPlayerIndex = (int) (existingRounds % match.expectedPlayers); // round robin

        if (currentPlayerIndex < match.players.size()) {
            round.player = match.players.get(currentPlayerIndex).player;
        }
        round.roundIndex = (int) existingRounds + 1;
        round.startTime = LocalDateTime.now();
        round.persist();
        return match;
    }

    @POST
    @Path("/matches/{id}/hardware/round/end")
    @Transactional
    public Match hardwareRoundEnd(@PathParam("id") Long id, HardwareRoundEndRequest req) {
        Match match = Match.findById(id);
        if (match == null)
            throw new NotFoundException();

        // Letzte aktive Runde finden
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
        return match;
    }
}
