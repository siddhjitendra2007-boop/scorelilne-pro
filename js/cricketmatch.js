const FEED_URLS = [
  "https://www.espncricinfo.com/rss/livescores.xml",
  "https://feeds.feedburner.com/cricbuzz?format=xml"
];
const RSS_PROXY_URL = "https://api.allorigins.win/raw?url=";
const match = document.getElementById("match-details");

function normalize(text = "") {
  return text.replace(/\s+/g, " ").trim();
}

function extractTeams(input = "") {
  const cleaned = normalize(input);
  const byVs = cleaned.match(/(.+?)\s+vs\.?\s+(.+?)(?:,| -|:|$)/i) || cleaned.match(/(.+?)\s+v\s+(.+?)(?:,| -|:|$)/i);
  if (byVs) {
    return { home: byVs[1].trim(), away: byVs[2].trim() };
  }
  return { home: "Team 1", away: "Team 2" };
}

function extractScore(text = "") {
  const scores = Array.from(text.matchAll(/(\d+\/\d+)/g)).map((item) => item[1]);
  return {
    score: scores[0] || "Live",
    secondInnings: scores[1] || "TBA"
  };
}

function parseFeed(xmlText) {
  if (!xmlText) return [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "application/xml");
  const items = Array.from(doc.querySelectorAll("item")).length
    ? Array.from(doc.querySelectorAll("item"))
    : Array.from(doc.querySelectorAll("entry"));

  return items.slice(0, 6).map((item) => {
    const title = normalize(item.querySelector("title")?.textContent || "Live cricket update");
    const description = normalize(item.querySelector("description")?.textContent || item.querySelector("content")?.textContent || "");
    const link = item.querySelector("link")?.textContent || "cricket.html";
    const status = /(live|current|inning|over|ball|runs)/i.test(`${title} ${description}`)
      ? "Live"
      : /(upcoming|tomorrow|preview|schedule)/i.test(`${title} ${description}`)
        ? "Upcoming"
        : "Latest";
    const { home, away } = extractTeams(title);
    const { score, secondInnings } = extractScore(`${title} ${description}`);
    return {
      title,
      description,
      link,
      status,
      home,
      away,
      score,
      secondInnings
    };
  });
}

async function loadMatchDetails() {
  if (!match) return;

  const params = new URLSearchParams(window.location.search);
  const matchDataParam = params.get("match") || "";

  let teams = "India vs England";
  let summary = "Live cricket coverage is being refreshed from current match feeds.";
  let league = "Live cricket update";
  let status = "Live";
  let score = "Live";
  let overs = "Latest update";
  let commentary = [
    "The latest over is being tracked from the live feed.",
    "Momentum is shifting as both sides fight for control.",
    "Stay tuned for the next major breakthrough."
  ];

  if (matchDataParam) {
    const [teamsPart, leaguePart, summaryPart] = matchDataParam.split("|");
    if (teamsPart) teams = teamsPart.trim();
    if (leaguePart) league = leaguePart.trim();
    if (summaryPart) summary = summaryPart.trim();
  }

  const [teamOne, teamTwo] = teams.split(/\s+vs\.?\s+/i);

  for (const url of FEED_URLS) {
    try {
      const xmlText = await window.fetchWithCache(`${RSS_PROXY_URL}${encodeURIComponent(url)}`, {
        cacheKey: `cricketmatch:${url}`,
        ttl: 8 * 60 * 1000,
        retries: 2,
        responseType: "text",
        fallbackValue: ""
      });
      const feedItems = parseFeed(xmlText);
      const topItem = feedItems[0];
      if (topItem) {
        summary = normalize(topItem.description || topItem.title || summary);
        league = normalize(topItem.title.split(",")[0] || league);
        status = topItem.status;
        score = topItem.score || score;
        overs = topItem.secondInnings ? `${topItem.score} / ${topItem.secondInnings}` : overs;
        commentary = [
          summarizeCommentary(topItem.title),
          summarizeCommentary(topItem.description),
          "Live match updates are being pulled from the latest cricket feed."
        ].filter(Boolean);
        break;
      }
    } catch (error) {
      console.warn("Cricket match feed failed", error);
    }
  }

  const battingRows = [
    { name: teamOne || "Team 1", runs: "--", balls: "--", fours: "--", sixes: "--", sr: "--" },
    { name: teamTwo || "Team 2", runs: "--", balls: "--", fours: "--", sixes: "--", sr: "--" }
  ];
  const bowlingRows = [
    { name: teamOne || "Team 1", overs: "--", runs: "--", wickets: "--", econ: "--" },
    { name: teamTwo || "Team 2", overs: "--", runs: "--", wickets: "--", econ: "--" }
  ];

  match.innerHTML = `
    <div class="match-detail-shell">
      <div class="match-overview-card">
        <div class="live-badge live">${status}</div>
        <h1>🏏 ${league}</h1>
        <h2>${teams}</h2>
        <p><strong>${summary}</strong></p>

        <div class="teams-row" style="margin: 20px 0;">
          <div class="team">
            <h3>${teamOne || "Team 1"}</h3>
            <p>${score}</p>
          </div>
          <div class="score">
            <strong>${score}</strong>
            <small>${overs}</small>
          </div>
          <div class="team">
            <h3>${teamTwo || "Team 2"}</h3>
            <p>${score}</p>
          </div>
        </div>
      </div>

      <div class="match-scorecard-card">
        <h3>Full Scorecard</h3>
        <div class="match-scorecard-grid">
          <div>
            <h4>${teamOne || "Team 1"} - Batting</h4>
            <table class="scorecard-table">
              <thead>
                <tr><th>Batsman</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr>
              </thead>
              <tbody>
                ${battingRows.map((row) => `<tr><td>${row.name}</td><td>${row.runs}</td><td>${row.balls}</td><td>${row.fours}</td><td>${row.sixes}</td><td>${row.sr}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
          <div>
            <h4>${teamTwo || "Team 2"} - Bowling</h4>
            <table class="scorecard-table">
              <thead>
                <tr><th>Bowler</th><th>O</th><th>R</th><th>W</th><th>Econ</th></tr>
              </thead>
              <tbody>
                ${bowlingRows.map((row) => `<tr><td>${row.name}</td><td>${row.overs}</td><td>${row.runs}</td><td>${row.wickets}</td><td>${row.econ}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="match-commentary-card">
        <h3>Over-by-Over Commentary</h3>
        <ul class="commentary-list">
          ${commentary.map((line) => `<li>${line}</li>`).join("")}
        </ul>
      </div>
    </div>
  `;
}

function summarizeCommentary(text = "") {
  if (!text) return "";
  const normalized = normalize(text).replace(/https?:\/\/[^\s]+/g, "");
  return normalized.length > 140 ? `${normalized.slice(0, 137)}...` : normalized;
}

loadMatchDetails();