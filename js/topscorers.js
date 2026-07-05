const scorersGrid = document.getElementById("scorers-grid");
const API_KEY = "374b7f8f9c9f8ccec497ffe25a7bd15c";
const API_BASE_URL = "https://v3.football.api-sports.io";

async function loadScorers() {
    if (!scorersGrid) return;

    scorersGrid.innerHTML = "<div class=\"loading-card\">Loading top scorers...</div>";

    try {
        const response = await fetch(`${API_BASE_URL}/players/topscorers?league=39&season=2025`, {
            headers: { "x-apisports-key": API_KEY }
        });
        const data = await response.json();
        const scorers = data?.response || [];

        if (!scorers.length) {
            scorersGrid.innerHTML = "<div class=\"error-card\">No top scorers available right now.</div>";
            return;
        }

        scorersGrid.innerHTML = scorers.slice(0, 8).map((player) => `
            <div class="team-card">
                <img src="${player.player?.photo || 'https://media.api-sports.io/football/players/1.png'}" class="player-photo" alt="${player.player?.name || 'Player'}">
                <h3>${player.player?.name || 'Unknown Player'}</h3>
                <p>${player.statistics?.[0]?.team?.name || 'Team'}</p>
                <p>${player.player?.nationality || 'Nationality'}</p>
                <h2>⚽ ${player.statistics?.[0]?.goals?.total || 0}</h2>
                <button class="view-team-btn" onclick="window.location.href='player.html?id=${player.player?.id || 1}'">View Profile →</button>
            </div>
        `).join('');
    } catch (error) {
        console.error(error);
        scorersGrid.innerHTML = "<div class=\"error-card\">Unable to load top scorers.</div>";
    }
}

loadScorers();