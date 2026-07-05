const params = new URLSearchParams(window.location.search);

const id = params.get("id");

const container = document.getElementById("player-profile");

if (!container) {
    console.error("Player profile container not found");
} else {

const players = {

1100:{
name:"Erling Haaland",
photo:"https://media.api-sports.io/football/players/1100.png",
club:"Manchester City",
country:"Norway",
position:"Forward",
age:25,
goals:29,
assists:8
},

306:{
name:"Mohamed Salah",
photo:"https://media.api-sports.io/football/players/306.png",
club:"Liverpool",
country:"Egypt",
position:"Forward",
age:33,
goals:27,
assists:12
},

184:{
name:"Harry Kane",
photo:"https://media.api-sports.io/football/players/184.png",
club:"Bayern Munich",
country:"England",
position:"Forward",
age:32,
goals:25,
assists:7
}

};

const player = players[id];

if(!player){

container.innerHTML="<h2>Player Not Found</h2>";

}else{

container.innerHTML=`

<div class="team-profile">

<img src="${player.photo}" class="player-photo">

<h1>${player.name}</h1>

<hr>

<p><strong>Club:</strong> ${player.club}</p>

<p><strong>Country:</strong> ${player.country}</p>

<p><strong>Position:</strong> ${player.position}</p>

<p><strong>Age:</strong> ${player.age}</p>

<p><strong>Goals:</strong> ⚽ ${player.goals}</p>

<p><strong>Assists:</strong> 🎯 ${player.assists}</p>

</div>

`;

}
}