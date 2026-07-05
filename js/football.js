// Paste your SportsDB API key here. Do not commit the real key if you later publish this file publicly.
const API_KEY = "123"; // replace 123 with your actual SportsDB API key
const API_BASE_URL = `https://www.thesportsdb.com/api/v1/json/${API_KEY}`;
const RSS_FEED_URL = "https://www.espn.com/espn/rss/news";
const RSS_PROXY_URL = "https://api.allorigins.win/raw?url=";

const slider = document.getElementById("football-slider");
const leagueSelect = document.getElementById("league");
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
const liveCountEl = document.getElementById("liveMatchesCount");
const newsContainer = document.getElementById("football-news-list");

let matchType = "live";
const today = new Date().toISOString().split("T")[0];

// Fallback mock data for when API is unavailable
const fallbackMatches = [
    {
        teams: { home: { name: "Live fixture", logo: "" }, away: { name: "Live fixture", logo: "" } },
        goals: { home: null, away: null },
        fixture: { id: 1000, status: { short: "LIVE" }, date: new Date().toISOString() },
        league: { id: 39, name: "Live football update" }
    },
    {
        teams: { home: { name: "Live fixture", logo: "" }, away: { name: "Live fixture", logo: "" } },
        goals: { home: null, away: null },
        fixture: { id: 1001, status: { short: "FT" }, date: new Date().toISOString() },
        league: { id: 140, name: "Live football update" }
    },
    {
        teams: { home: { name: "Live fixture", logo: "" }, away: { name: "Live fixture", logo: "" } },
        goals: { home: null, away: null },
        fixture: { id: 1002, status: { short: "NS" }, date: new Date(Date.now() + 86400000).toISOString() },
        league: { id: 61, name: "Live football update" }
    }
];

const fallbackNews = [
    {
        title: "Live football update from the latest fixtures",
        description: "The newest matchday stories are being refreshed from live sources.",
        urlToImage: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80",
        url: "#"
    },
    {
        title: "Live football update from the latest fixtures",
        description: "The newest matchday stories are being refreshed from live sources.",
        urlToImage: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80",
        url: "#"
    },
    {
        title: "Live football update from the latest fixtures",
        description: "The newest matchday stories are being refreshed from live sources.",
        urlToImage: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=800&q=80",
        url: "#"
    }
];

function showLoading(message) {
    if (!slider) return;
    slider.innerHTML = `<div class="loading-card"><h3>${message}</h3></div>`;
}

function showError(message) {
    if (!slider) return;
    slider.innerHTML = `<div class="error-card"><h3>${message}</h3></div>`;
}

function getSeasonCandidates(leagueId) {
    if (String(leagueId) === "1") return [2022, 2024, 2025];
    return [2024, 2025, 2022];
}

function buildFixturesUrl() {
    return `${API_BASE_URL}/eventsnextleague.php?id=4328`;
}
function filterMatchesByLeague(matches, leagueId) {
    if (!leagueId) return matches;

    return matches.filter(match =>
        String(match.idLeague || match.league?.id) === String(leagueId)
    );
}

function normalizeMatch(match) {
    if (match.teams) return match;
    return {
        teams: {
            home: { name: match.strHomeTeam || "Home", logo: "" },
            away: { name: match.strAwayTeam || "Away", logo: "" }
        },
        goals: { home: match.intHomeScore ?? null, away: match.intAwayScore ?? null },
        fixture: { id: match.idEvent, status: { short: match.strStatus || "NS" }, date: match.dateEvent || match.strTimestamp || new Date().toISOString() },
        league: { id: match.idLeague || 4328, name: match.strLeague || "Football" }
    };
}

function createMatchCard(match) {
    const normalized = normalizeMatch(match);
    const home = normalized.teams?.home;
    const away = normalized.teams?.away;
    const fixture = normalized.fixture;
    const status = fixture?.status?.short || "NS";
    const kickoff = fixture?.date ? new Date(fixture.date).toLocaleString() : "TBD";
    const score = `${normalized.goals?.home ?? "-"} : ${normalized.goals?.away ?? "-"}`;
    const highlightUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${home?.name || "Home"} vs ${away?.name || "Away"} highlights`)}`;

    return `
        <div class="match-card">
            <span class="live-badge">${status}</span>
            <p class="match-league">${match.league?.name || "Match"}</p>
            <div class="teams-row">
                <div class="team">
                    <img src="${home?.logo || ""}" alt="${home?.name || "Home"}">
                    <h4>${home?.name || "Home"}</h4>
                </div>
                <div class="score">${score}</div>
                <div class="team">
                    <img src="${away?.logo || ""}" alt="${away?.name || "Away"}">
                    <h4>${away?.name || "Away"}</h4>
                </div>
            </div>
            <small>${kickoff}</small>
            <div class="match-actions">
                <a class="view-team-btn" href="match.html?id=${fixture?.id || ""}">View details</a>
                <a class="highlight-link" href="${highlightUrl}" target="_blank" rel="noreferrer">Highlights</a>
            </div>
        </div>
    `;
}

async function loadLeagueMatches() {
    if (!slider) return;
    showLoading("Loading Matches...");

    try {
        const leagueId = leagueSelect?.value || "39";
        let matches = [];

        if (matchType === "live") {
            const data = await window.fetchWithCache(buildFixturesUrl(), {
                cacheKey: `football:fixtures:${leagueId}`,
                ttl: 8 * 60 * 1000,
                retries: 2,
                responseType: "json",
                fallbackValue: { events: [] }
            });
            matches = filterMatchesByLeague(data?.events || [], leagueId);
        } else {
            const data = await window.fetchWithCache(buildFixturesUrl(), {
                cacheKey: `football:fixtures:all`,
                ttl: 8 * 60 * 1000,
                retries: 2,
                responseType: "json",
                fallbackValue: { events: [] }
            });
            matches = data?.events || [];
        }

        slider.innerHTML = "";
        
        // If no matches from API, use fallback data
        if (!matches.length) {
            matches = fallbackMatches;
        }

        matches.forEach((match) => {
            slider.innerHTML += createMatchCard(match);
        });

        if (liveCountEl) liveCountEl.textContent = matchType === "live" ? matches.length : "0";
    } catch (error) {
        console.error(error);
        // Use fallback data on error
        slider.innerHTML = "";
        fallbackMatches.forEach((match) => {
            slider.innerHTML += createMatchCard(match);
        });
        if (liveCountEl) liveCountEl.textContent = fallbackMatches.length;
    }
}

async function loadNews() {
    if (!newsContainer) return;
    newsContainer.innerHTML = '<div class="loading-card">Loading news...</div>';

    let articles = [];

    if (typeof window.fetchNewsArticles === "function") {
        try {
            articles = await window.fetchNewsArticles({
                query: "football",
                category: "sports",
                country: "us",
                pageSize: 4
            });
        } catch (error) {
            console.warn("Football news API failed, falling back to RSS", error);
            articles = [];
        }
    }

    if (!articles.length) {
        try {
            const xmlText = await window.fetchWithCache(`${RSS_PROXY_URL}${encodeURIComponent(RSS_FEED_URL)}`, {
                cacheKey: `football:rss:${RSS_FEED_URL}`,
                ttl: 10 * 60 * 1000,
                retries: 2,
                responseType: "text",
                fallbackValue: ""
            });
            const parser = new DOMParser();
            const doc = parser.parseFromString(xmlText, "application/xml");
            const items = Array.from(doc.querySelectorAll("item")).slice(0, 4);
            articles = items.map((item) => ({
                title: item.querySelector("title")?.textContent || "Latest football update",
                description: item.querySelector("description")?.textContent?.replace(/<[^>]+>/g, "").trim() || "Latest football update",
                url: item.querySelector("link")?.textContent || "football.html",
                urlToImage: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80"
            }));
        } catch (error) {
            console.warn("Football RSS fallback failed", error);
            articles = [];
        }
    }

    if (!articles.length) {
        newsContainer.innerHTML = fallbackNews.slice(0, 4).map((article) => `
            <div class="news-card">
                <img src="${article.urlToImage || "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80"}" alt="${article.title}">
                <div class="news-content">
                    <h3>${article.title}</h3>
                    <p>${article.description || "Latest football update"}</p>
                    <a href="${article.url || "#"}" target="_blank" rel="noreferrer" class="view-team-btn">Read More →</a>
                </div>
            </div>
        `).join("");
        return;
    }

    newsContainer.innerHTML = articles.map((article) => `
        <div class="news-card">
            <img src="${article.urlToImage || "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80"}" alt="${article.title}">
            <div class="news-content">
                <h3>${article.title}</h3>
                <p>${article.description || "Latest football update"}</p>
                <a href="${article.url || "#"}" target="_blank" rel="noreferrer" class="view-team-btn">Read More →</a>
            </div>
        </div>
    `).join("");
}

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        filterButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");
        matchType = button.dataset.type || "live";
        loadLeagueMatches();
    });
});

if (leagueSelect) {
    leagueSelect.addEventListener("change", loadLeagueMatches);
}

loadLeagueMatches();
loadNews();
setInterval(loadNews, 60000);
