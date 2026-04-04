package com.strange.flipper.resource;

import com.strange.flipper.model.Match;
import com.strange.flipper.model.Player;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.List;

@Path("/api")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class MatchResource {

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

    @GET
    @Path("/matches")
    public List<Match> getMatches() {
        return Match.listAll();
    }

    @POST
    @Path("/matches/start")
    @Transactional
    public Match startMatch(Match match) {
        // Dummy logic zur Registrierung eines neuen Matches
        match.status = "RUNNING";
        match.persist();
        return match;
    }
}
