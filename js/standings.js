const tableContainer = document.getElementById("standings-table") || document.getElementById("standings-preview");
const leagueSelect = document.getElementById("league");
const API_KEY = "374b7f8f9c9f8ccec497ffe25a7bd15c";
const API_BASE_URL = "https://v3.football.api-sports.io";

function getSeasonCandidates(leagueId) {
    if (String(leagueId) === "1") return [2022, 2024, 2025];
    return [2024, 2025, 2022];
}

async function loadStandings() {
    if (!tableContainer) return;

    tableContainer.innerHTML = "<div class=\"loading-card\">Loading standings...</div>";

    try {
        const league = leagueSelect?.value || "1";
        const seasons = getSeasonCandidates(league);
        let standings = [];

        for (const season of seasons) {
            const response = await fetch(`${API_BASE_URL}/standings?league=${league}&season=${season}`, {
                headers: { "x-apisports-key": API_KEY }
            });
            const data = await response.json();
            standings = data?.response?.[0]?.league?.standings?.[0] || [];
            if (standings.length) break;
        }

        if (!standings.length) {
            tableContainer.innerHTML = "<div class=\"error-card\">No standings available right now.</div>";
            return;
        }

        let html = `
            <table class="standings-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Club</th>
                        <th>P</th>
                        <th>W</th>
                        <th>D</th>
                        <th>L</th>
                        <th>GD</th>
                        <th>Pts</th>
                    </tr>
                </thead>
                <tbody>
        `;

        standings.forEach((team) => {
            html += `
                <tr>
                    <td>${team.rank}</td>
                    <td style="display:flex;align-items:center;gap:10px;">
                        <img src="${team.team.logo}" width="28" alt="${team.team.name}">
                        ${team.team.name}
                    </td>
                    <td>${team.all.played}</td>
                    <td>${team.all.win}</td>
                    <td>${team.all.draw}</td>
                    <td>${team.all.lose}</td>
                    <td>${team.goalsDiff}</td>
                    <td><strong>${team.points}</strong></td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        tableContainer.innerHTML = html;
    } catch (error) {
        console.error(error);
        tableContainer.innerHTML = "<div class=\"error-card\">Unable to load standings.</div>";
    }
}

if (leagueSelect) {
    leagueSelect.addEventListener("change", loadStandings);
}

loadStandings();