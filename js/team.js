const API_KEY = "acf7baa42182412d69c34170a6d26604";

const params = new URLSearchParams(window.location.search);
const teamId = params.get("id");

const container = document.getElementById("team-info");

async function loadTeam() {

    if (!container) {
        console.error("Team info container not found");
        return;
    }

    if (!teamId) {
        container.innerHTML = "<h2>No Team Selected</h2>";
        return;
    }

    container.innerHTML = "<h2>Loading Team...</h2>";

    try {

        const response = await fetch(
            `https://v3.football.api-sports.io/teams?id=${teamId}`,
            {
                headers: {
                    "x-apisports-key": API_KEY
                }
            }
        );

        const data = await response.json();

        if (!data.response || data.response.length === 0) {
            container.innerHTML = "<h2>Team Not Found</h2>";
            return;
        }

        const team = data.response[0].team;
        const venue = data.response[0].venue;

        container.innerHTML = `
            <div class="team-card">

                <img src="${team.logo}" width="120">

                <h2>${team.name}</h2>

                <p>🌍 Country: ${team.country}</p>

                <p>🏟 Stadium: ${venue.name}</p>

                <p>📍 City: ${venue.city}</p>

                <p>📅 Founded: ${team.founded}</p>

            </div>
        `;

    } catch (error) {

        console.log(error);
        container.innerHTML = "<h2>Unable to load team data</h2>";

    }

}

loadTeam();