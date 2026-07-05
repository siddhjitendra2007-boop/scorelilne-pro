
document.addEventListener("DOMContentLoaded", () => {
  const featured = document.getElementById("featured-cricket-match");
  const slider = document.getElementById("cricket-slider");
  const points = document.getElementById("points-preview");
  const players = document.getElementById("top-players-preview");
  const news = document.getElementById("cricket-news-preview");
  const liveCount = document.getElementById("liveCount");
  const seriesSelect = document.getElementById("series");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  
  // Paste your cricket API key below.
  // Replace YOUR_CRIC_API_KEY with the real key from your cricket API provider.
  const CRICKET_API_KEY = "2845d052-86d7-4c35-afa8-74adb5fc5781";
  const CRICKET_API_BASE_URL = `https://cricapi.com/api/v1/currentMatches?apikey=${CRICKET_API_KEY}`;
  
  // Helper to safely update DOM elements
  const updateElement = (el, content) => {
    if (el) el.innerHTML = content;
  };

  const fallbackMatches = [
    {
      league: "Live cricket update",
      home: "Live fixture",
      away: "Live fixture",
      score1: "--",
      score2: "--",
      status: "Live",
      summary: "Scores and commentary are being refreshed from live cricket feeds."
    },
    {
      league: "Live cricket update",
      home: "Live fixture",
      away: "Live fixture",
      score1: "--",
      score2: "--",
      status: "Upcoming",
      summary: "Upcoming cricket action will appear here as soon as live data is available."
    },
    {
      league: "Live cricket update",
      home: "Live fixture",
      away: "Live fixture",
      score1: "--",
      score2: "--",
      status: "Finished",
      summary: "Recent match details are being updated from live coverage."
    }
  ];

  const fallbackStandings = [
    { pos: 1, team: "CSK", p: 14, pts: 20 },
    { pos: 2, team: "MI", p: 14, pts: 18 },
    { pos: 3, team: "RCB", p: 14, pts: 17 },
    { pos: 4, team: "GT", p: 14, pts: 16 }
  ];

  const fallbackPlayers = [
    { name: "Virat Kohli", stat: "Runs", value: "742", detail: "14 matches" },
    { name: "Jasprit Bumrah", stat: "Wickets", value: "27", detail: "14 matches" },
    { name: "Shubman Gill", stat: "Runs", value: "689", detail: "14 matches" }
  ];

  const fallbackNews = [
    {
      title: "Live cricket update",
      body: "Latest match developments and stories are being refreshed from live feeds.",
      link: "cricketnews.html"
    },
    {
      title: "Live cricket update",
      body: "Latest match developments and stories are being refreshed from live feeds.",
      link: "cricketnews.html"
    },
    {
      title: "Live cricket update",
      body: "Latest match developments and stories are being refreshed from live feeds.",
      link: "cricketnews.html"
    }
  ];

  let liveMatches = [...fallbackMatches];
  let newsItems = [...fallbackNews];
  let activeFilter = "today";

  function normalize(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }

  function getCategory(status) {
    const value = (status || "").toLowerCase();
    if (/(live|current|inning|ball|over|running)/.test(value)) return "live";
    if (/(upcoming|tomorrow|starts|preview|schedule)/.test(value)) return "upcoming";
    return "today";
  }

  function parseMatchFromFeed(item) {
    const title = normalize(item.title || item.querySelector("title")?.textContent || "Upcoming Match");
    const description = normalize(item.description || item.querySelector("description")?.textContent || item.querySelector("content")?.textContent || "");
    const link = item.link || item.querySelector("link")?.textContent || "#";
    const text = `${title} ${description}`;

    let status = "Today";
    if (/(live|current|inning|over|ball|scoreboard|runs)/i.test(text)) {
      status = "Live";
    } else if (/(upcoming|tomorrow|starts|preview|schedule)/i.test(text)) {
      status = "Upcoming";
    } else if (/(won|beat|defeated|completed|finished|result)/i.test(text)) {
      status = "Finished";
    }

    const vsMatch = title.match(/(.+?)\s+vs\.?\s+(.+?)(?:,| -|:|$)/i) || title.match(/(.+?)\s+v\s+(.+?)(?:,| -|:|$)/i);
    const home = vsMatch ? vsMatch[1].trim() : "India";
    const away = vsMatch ? vsMatch[2].trim() : "Australia";

    const scores = Array.from(text.matchAll(/(\d+\/\d+)/g)).map((m) => m[1]);
    const score1 = scores[0] || "Today";
    const score2 = scores[1] || "TBA";
    const league = title.split(",")[0].trim() || "Cricket";

    return {
      league,
      home,
      away,
      score1,
      score2,
      status,
      summary: description || title,
      link
    };
  }

  function parseFeed(xmlText) {
    if (!xmlText) return [];
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, "application/xml");
    const items = Array.from(doc.querySelectorAll("item")).length
      ? Array.from(doc.querySelectorAll("item"))
      : Array.from(doc.querySelectorAll("entry"));

    return items.slice(0, 6).map(parseMatchFromFeed);
  }

  async function fetchFeed(url) {
    return window.fetchWithCache(url, {
      cacheKey: `cricket:${url}`,
      ttl: 8 * 60 * 1000,
      retries: 2,
      responseType: "text",
      fallbackValue: ""
    });
  }

  async function fetchWithProxy(url) {
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    return window.fetchWithCache(proxyUrl, {
      cacheKey: `cricket:proxy:${url}`,
      ttl: 8 * 60 * 1000,
      retries: 2,
      responseType: "text",
      fallbackValue: ""
    });
  }

  const hasNewsApi = typeof window.fetchNewsArticles === "function";

  async function loadCricketNews() {
    if (!news) return;

    news.innerHTML = '<div class="loading-card">Loading cricket news...</div>';

    let articles = [];

    if (hasNewsApi) {
      try {
        articles = await window.fetchNewsArticles({
          query: "cricket",
          category: "sports",
          country: "us",
          pageSize: 6
        });
      } catch (error) {
        console.warn("Cricket news API failed, falling back to feed parser", error);
        articles = [];
      }
    }

    if (!articles.length) {
      try {
        const xmlText = await fetchWithProxy("https://www.espncricinfo.com/rss/livescores.xml");
        const parsed = parseFeed(xmlText);
        articles = parsed.slice(0, 6).map((item) => ({
          title: item.title,
          description: item.summary,
          url: item.link,
          urlToImage: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80"
        }));
      } catch (error) {
        console.warn("Cricket RSS fallback failed", error);
        articles = [];
      }
    }

    if (!articles.length) {
      news.innerHTML = fallbackNews.map((article) => `
        <div class="news-card">
          <div style="background:#f0f0f0;height:150px;display:flex;align-items:center;justify-content:center;color:#ccc;font-size:40px;">
            📰
          </div>
          <div class="news-content">
            <h3>${article.title}</h3>
            <p>${article.body}</p>
            <a href="${article.link}" class="view-team-btn">Read More →</a>
          </div>
        </div>
      `).join("");
      return;
    }

    news.innerHTML = articles.slice(0, 6).map((item) => `
      <div class="news-card">
        <img src="${item.urlToImage || 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80'}" alt="${item.title}">
        <div class="news-content">
          <h3>${item.title}</h3>
          <p>${item.description || 'Latest cricket news'}</p>
          <a href="${item.url || '#'}" class="view-team-btn">Read More →</a>
        </div>
      </div>
    `).join("");
  }

  async function loadCricketData() {
    const feedUrls = [
      "https://www.espncricinfo.com/rss/livescores.xml",
      "https://feeds.feedburner.com/cricbuzz?format=xml"
    ];

    for (const url of feedUrls) {
      try {
        const xmlText = await window.fetchWithCache(url, {
          cacheKey: `cricket:${url}`,
          ttl: 8 * 60 * 1000,
          retries: 2,
          responseType: "text",
          fallbackValue: ""
        });
        const parsed = parseFeed(xmlText);
        if (parsed.length) {
          liveMatches = parsed;
          newsItems = parsed.slice(0, 3).map((match) => ({
            title: `${match.home} vs ${match.away}`,
            body: match.summary,
            link: match.link
          }));
          render();
          return;
        }
      } catch {
        try {
          const xmlText = await fetchWithProxy(url);
          const parsed = parseFeed(xmlText);
          if (parsed.length) {
            liveMatches = parsed;
            newsItems = parsed.slice(0, 3).map((match) => ({
              title: `${match.home} vs ${match.away}`,
              body: match.summary,
              link: match.link
            }));
            render();
            return;
          }
        } catch {
          // fall back below
        }
      }
    }

    render();
  }

  function renderFeaturedMatch(matches) {
    if (!featured) return;
    
    const match = matches[0] || fallbackMatches[0];
    
    featured.innerHTML = `
      <div class="match-card live">
        <span class="live-badge live">${match.status}</span>
        <h2>${match.league}</h2>
        <div class="teams-row">
          <div class="team">
            <h3>${match.home}</h3>
          </div>
          <div class="score">
            ${match.score1}<br><small class="score-small">vs</small><br>${match.score2}
          </div>
          <div class="team">
            <h3>${match.away}</h3>
          </div>
        </div>
        <p><strong>Summary:</strong> ${match.summary}</p>
        <a class="view-team-btn" href="cricketmatch.html?match=${encodeURIComponent(`${match.home} vs ${match.away}|${match.league}|${match.summary}`)}">View Details →</a>
      </div>
    `;
  }

  function renderMatches(matches) {
    if (!slider) return;
    
    const visibleMatches = matches.filter((match) => {
      if (activeFilter === "all") return true;
      return getCategory(match.status) === activeFilter;
    });

    const sourceMatches = visibleMatches.length ? visibleMatches : matches;

    if (!sourceMatches.length) {
      slider.innerHTML = '<div class="empty-state"><h3>No Matches Available</h3><p>Check back later for upcoming matches</p></div>';
      return;
    }

    slider.innerHTML = sourceMatches.map((match) => `
      <div class="match-card ${match.status.toLowerCase().split(' ')[0] || 'today'}">
        <span class="live-badge ${match.status.toLowerCase().split(' ')[0] || 'today'}">${match.status}</span>
        <h3>${match.league}</h3>
        <div class="teams-row">
          <div class="team">
            <h4>${match.home}</h4>
          </div>
          <div class="score score-small">${match.score1}<br>${match.score2}</div>
          <div class="team">
            <h4>${match.away}</h4>
          </div>
        </div>
        <p><small>${match.summary}</small></p>
        <a class="view-team-btn" href="cricketmatch.html?match=${encodeURIComponent(`${match.home} vs ${match.away}|${match.league}|${match.summary}`)}">View More →</a>
      </div>
    `).join("");
  }

  function renderStandings() {
    if (!points) return;
    points.innerHTML = `
      <table class="standings-table">
        <thead>
          <tr>
            <th>Position</th>
            <th>Team</th>
            <th>Played</th>
            <th>Points</th>
          </tr>
        </thead>
        <tbody>
          ${fallbackStandings.map((team) => `
            <tr>
              <td><strong>#${team.pos}</strong></td>
              <td>${team.team}</td>
              <td>${team.p}</td>
              <td><strong>${team.pts}</strong></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  function renderPlayers() {
    if (!players) return;
    players.innerHTML = `
      <div class="teams-grid">
        ${fallbackPlayers.map((player) => `
          <div class="team-card">
            <div style="font-size:28px;margin-bottom:8px;">🏏</div>
            <h3>${player.name}</h3>
            <p><strong>${player.stat}</strong></p>
            <p style="font-size:20px;color:#00d084;margin-bottom:8px;">${player.value}</p>
            <p style="font-size:12px;color:#999;">${player.detail}</p>
            <a class="view-team-btn" href="#">View Profile →</a>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderNews() {
    if (!news) return;
    news.innerHTML = `
      <div class="news-grid">
        ${newsItems.map((item) => `
          <div class="news-card">
            <div style="background:#f0f0f0;height:150px;display:flex;align-items:center;justify-content:center;color:#ccc;font-size:40px;">
              📰
            </div>
            <div class="news-content">
              <h3>${item.title}</h3>
              <p>${item.body}</p>
              <a href="${item.link}" class="view-team-btn">Read More →</a>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function render() {
    renderFeaturedMatch(liveMatches);
    renderMatches(liveMatches);
    renderStandings();
    renderPlayers();
    renderNews();

    const liveTotal = liveMatches.filter((match) => getCategory(match.status) === "live").length;
    if (liveCount) liveCount.textContent = liveTotal;
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      activeFilter = button.dataset.filter || "live";
      renderMatches(liveMatches);
    });
  });

  if (seriesSelect) {
    seriesSelect.addEventListener("change", (event) => {
      const selectedSeries = event.target.value;
      if (featured) {
        const title = featured.querySelector("h2");
        if (title) title.textContent = selectedSeries;
      }
    });
  }

  loadCricketData();
});