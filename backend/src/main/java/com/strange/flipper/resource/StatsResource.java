package com.strange.flipper.resource;

import com.strange.flipper.model.*;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Path("/api/stats")
@Produces(MediaType.APPLICATION_JSON)
public class StatsResource {

    @GET
    @Path("/global")
    public Map<String, Object> getGlobalStats() {
        Map<String, Object> stats = new HashMap<>();
        
        // Highscore
        MatchPlayer topPlayer = MatchPlayer.find("order by finalScore desc").firstResult();
        if (topPlayer != null) {
            stats.put("highscore", topPlayer.finalScore);
            stats.put("highscorePlayer", topPlayer.player.name);
        } else {
            stats.put("highscore", 0);
        }

        long totalMatches = Match.count("status", MatchState.FINISHED);
        stats.put("totalMatchesPlayed", totalMatches);
        
        return stats;
    }

    @GET
    @Path("/players")
    public List<Player> getPlayerLeaderboard() {
        // Dummy Query für schnelles Dashboard: Gibt Spieler zurück
        return Player.listAll();
    }
}
