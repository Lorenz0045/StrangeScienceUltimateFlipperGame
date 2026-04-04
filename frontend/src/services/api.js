// src/services/api.js

const BASE_URL = '/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorMsg = await response.text().catch(() => 'Unbekannter API Fehler');
    throw new Error(`Fehler ${response.status}: ${errorMsg}`);
  }
  
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
};

export const api = {
  // --- PLAYERS ---
  getPlayers: () => 
    fetch(`${BASE_URL}/players`).then(handleResponse),
    
  createPlayer: (playerData) => 
    fetch(`${BASE_URL}/players`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(playerData)
    }).then(handleResponse),

  updatePlayer: (id, playerData) => 
    fetch(`${BASE_URL}/players/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(playerData)
    }).then(handleResponse),

  // --- MATCHES ---
  getCurrentMatch: () => 
    fetch(`${BASE_URL}/matches/current`).then(handleResponse),
    
  setupMatch: (playerIds) => 
    fetch(`${BASE_URL}/matches/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerIds })
    }).then(handleResponse),
    
  resolveConflict: (matchId) => 
    fetch(`${BASE_URL}/matches/${matchId}/ui/resolve-conflict`, {
      method: 'POST'
    }).then(handleResponse),

  // --- STATS ---
  getGlobalStats: () => 
    fetch(`${BASE_URL}/stats/global`).then(handleResponse),
};