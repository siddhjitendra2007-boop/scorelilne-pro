// =======================================
// SCORELINE PRO Teams
// =======================================

const teamsGrid = document.getElementById("teams-grid");
const leagueSelect = document.getElementById("league");

const teams = [

{
    id:50,
    name:"Manchester City",
    country:"England",
    logo:"https://media.api-sports.io/football/teams/50.png"
},

{
    id:40,
    name:"Liverpool",
    country:"England",
    logo:"https://media.api-sports.io/football/teams/40.png"
},

{
    id:42,
    name:"Arsenal",
    country:"England",
    logo:"https://media.api-sports.io/football/teams/42.png"
},

{
    id:49,
    name:"Chelsea",
    country:"England",
    logo:"https://media.api-sports.io/football/teams/49.png"
},

{
    id:33,
    name:"Manchester United",
    country:"England",
    logo:"https://media.api-sports.io/football/teams/33.png"
},

{
    id:47,
    name:"Tottenham",
    country:"England",
    logo:"https://media.api-sports.io/football/teams/47.png"
},

{
    id:541,
    name:"Real Madrid",
    country:"Spain",
    logo:"https://media.api-sports.io/football/teams/541.png"
},

{
    id:529,
    name:"Barcelona",
    country:"Spain",
    logo:"https://media.api-sports.io/football/teams/529.png"
},

{
    id:530,
    name:"Atletico Madrid",
    country:"Spain",
    logo:"https://media.api-sports.io/football/teams/530.png"
},

{
    id:157,
    name:"Bayern Munich",
    country:"Germany",
    logo:"https://media.api-sports.io/football/teams/157.png"
},

{
    id:165,
    name:"Borussia Dortmund",
    country:"Germany",
    logo:"https://media.api-sports.io/football/teams/165.png"
},

{
    id:489,
    name:"AC Milan",
    country:"Italy",
    logo:"https://media.api-sports.io/football/teams/489.png"
}

];

function loadTeams(){

    if (!teamsGrid) {
        console.error("Teams grid container not found");
        return;
    }

    teamsGrid.innerHTML="";

    teams.forEach(team=>{

        teamsGrid.innerHTML+=`

        <div class="team-card">

            <img src="${team.logo}" alt="${team.name}">

            <h3>${team.name}</h3>

            <p>${team.country}</p>

            <button class="view-team-btn"
            onclick="window.location.href='team.html?id=${team.id}'">

            View Team →

            </button>

        </div>

        `;

    });

}

// Change League (temporary)
leagueSelect.addEventListener("change",loadTeams);

// First Load
loadTeams();