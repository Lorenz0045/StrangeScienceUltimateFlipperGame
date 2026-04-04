package com.strange.flipper.resource;

import java.util.List;

import com.strange.flipper.model.Player;

import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("/api/players")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class PlayerResource {

    @GET
    public List<Player> getPlayers() {
        return Player.listAll();
    }

    @POST
    @Transactional
    public Player addPlayer(Player player) {
        player.persist();
        return player;
    }

    // NEU: Endpoint zum Aktualisieren existierender Spieler aus dem 3D-Editor
    @PUT
    @Path("/{id}")
    @Transactional
    public Player updatePlayer(@PathParam("id") Long id, Player updatedPlayer) {
        Player player = Player.findById(id);
        if (player == null) {
            throw new NotFoundException("Spieler nicht gefunden");
        }
        
        player.name = updatedPlayer.name;
        player.avatarColor = updatedPlayer.avatarColor;
        player.avatarConfig = updatedPlayer.avatarConfig;
        player.persist();
        
        return player;
    }
}