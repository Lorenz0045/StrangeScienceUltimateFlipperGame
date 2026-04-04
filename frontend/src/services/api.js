const BASE_URL = '/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorMsg = await response.text().catch(() => 'Unbekannter API Fehler');
    throw new Error(`Fehler ${response.status}: ${errorMsg}`);
  }
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) return response.json();
  return response.text();
};

export const api = {
  getPlayers: () => fetch(`${BASE_URL}/players`).then(handleResponse),
  createPlayer: (data) => fetch(`${BASE_URL}/players`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(handleResponse),
  updatePlayer: (id, data) => fetch(`${BASE_URL}/players/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(handleResponse),

  getCurrentMatch: () => fetch(`${BASE_URL}/matches/current`).then(handleResponse),
  setupMatch: (playerIds) => fetch(`${BASE_URL}/matches/setup`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerIds }) }).then(handleResponse),
  resolveConflict: (matchId) => fetch(`${BASE_URL}/matches/${matchId}/ui/resolve-conflict`, { method: 'POST' }).then(handleResponse),
  
  cancelMatch: (matchId) => fetch(`${BASE_URL}/matches/${matchId}/cancel`, { method: 'POST' }).then(handleResponse),
  getMatchRounds: (matchId) => fetch(`${BASE_URL}/matches/${matchId}/rounds`).then(handleResponse),
  updateRoundScore: (matchId, roundId, score) => fetch(`${BASE_URL}/matches/${matchId}/rounds/${roundId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ score }) }).then(handleResponse),
  
  getGlobalStats: () => fetch(`${BASE_URL}/stats/global`).then(handleResponse),
};