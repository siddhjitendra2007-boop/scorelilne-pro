const API_KEY = "374b7f8f9c9f8ccec497ffe25a7bd15c";

const params = new URLSearchParams(window.location.search);
const matchId = params.get("id");

const container = document.getElementById("match-info");
const statsContainer = document.getElementById("match-stats");
const eventsContainer = document.getElementById("match-events");

async function loadMatch() {

    if (!container) {
        console.error("Match info container not found");
        return;
    }

    if (!matchId) {

        container.innerHTML = "<h2>No Match Selected</h2>";
        return;

    }

    container.innerHTML = "<h2>Loading Match...</h2>";

    try {

        const response = await fetch(
            `https://v3.football.api-sports.io/fixtures?id=${matchId}`,
            {
                headers: {
                    "x-apisports-key": API_KEY
                }
            }
        );

        const data = await response.json();

        if (!data.response || data.response.length === 0) {

            container.innerHTML = "<h2>Match Not Found</h2>";
            return;

        }

        const match = data.response[0];

        container.innerHTML = `
        <div class="match-page">

            <h2>${match.league.name}</h2>

            <h3>${match.fixture.status.long}</h3>

            <div class="teams-row">

                <div class="team">
                    <img src="${match.teams.home.logo}">
                    <h3>${match.teams.home.name}</h3>
                </div>

                <div class="score">
                    ${match.goals.home ?? "-"} : ${match.goals.away ?? "-"}
                </div>

                <div class="team">
                    <img src="${match.teams.away.logo}">
                    <h3>${match.teams.away.name}</h3>
                </div>

            </div>

            <br>

            <h3>🏟 Stadium</h3>
            <p>${match.fixture.venue.name}</p>

            <h3>📍 City</h3>
            <p>${match.fixture.venue.city}</p>

            <h3>👨‍⚖️ Referee</h3>
            <p>${match.fixture.referee ?? "Not Available"}</p>

            <h3>📅 Date</h3>
            <p>${new Date(match.fixture.date).toLocaleString()}</p>

        </div>
        `;

        // Statistics

        const statsResponse = await fetch(
            `https://v3.football.api-sports.io/fixtures/statistics?fixture=${matchId}`,
            {
                headers: {
                    "x-apisports-key": API_KEY
                }
            }
        );

        const statsData = await statsResponse.json();

        statsContainer.innerHTML = "<h2>📊 Match Statistics</h2>";

        if (statsData.response.length >= 2) {

            const home = statsData.response[0];
            const away = statsData.response[1];

            let statsHTML = `
            <table class="stats-table">

                <tr>
                    <th>Statistic</th>
                    <th>${home.team.name}</th>
                    <th>${away.team.name}</th>
                </tr>
            `;

            home.statistics.forEach((item, index) => {

                statsHTML += `
                <tr>
                    <td>${item.type}</td>
                    <td>${item.value ?? "-"}</td>
                    <td>${away.statistics[index].value ?? "-"}</td>
                </tr>
                `;

            });

            statsHTML += "</table>";

            statsContainer.innerHTML += statsHTML;

        } else {

            statsContainer.innerHTML += "<p>No statistics available.</p>";

        }

        // Events

        const eventsResponse = await fetch(
            `https://v3.football.api-sports.io/fixtures/events?fixture=${matchId}`,
            {
                headers: {
                    "x-apisports-key": API_KEY
                }
            }
        );

        const eventsData = await eventsResponse.json();

        eventsContainer.innerHTML = "<h2>⚽ Match Timeline</h2>";

        if (eventsData.response.length === 0) {

            eventsContainer.innerHTML += "<p>No events available.</p>";

        } else {

            eventsData.response.forEach(event => {

                let icon = "⚽";

                if (event.type === "Card") icon = "🟨";
                if (event.detail === "Red Card") icon = "🟥";
                if (event.type === "subst" || event.type === "Substitution") icon = "🔄";

                eventsContainer.innerHTML += `
                <div class="event-card">

                    <strong>${event.time.elapsed}'</strong>

                    ${icon}

                    <strong>${event.player.name}</strong>

                    <br>

                    <small>${event.team.name}</small>

                </div>
                `;

            });

        }

    }

    catch (error) {

        console.error(error);

        container.innerHTML = "<h2>Unable to load match.</h2>";

    }

}

loadMatch();