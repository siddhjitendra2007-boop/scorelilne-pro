const RSS_PROXY_URL = "https://api.allorigins.win/raw?url=";
const newsGrid = document.getElementById("news-grid");

function createFootballCard(article) {
  return `
    <article class="news-card">
      <img src="${article.urlToImage || 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80'}" alt="${article.title}">
      <div class="news-content">
        <h3>${article.title}</h3>
        <small>${article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('en', { month: 'short', day: 'numeric' }) : article.date || 'Live feed'}</small>
        <p>${article.description}</p>
        <a class="view-team-btn" href="${article.url}" target="_blank" rel="noreferrer">Read More →</a>
      </div>
    </article>
  `;
}

async function loadFootballNews() {
  if (!newsGrid) return;

  newsGrid.innerHTML = '<div class="loading-card">Loading football news...</div>';

  let articles = [];

  if (typeof window.fetchNewsArticles === "function") {
    try {
      articles = await window.fetchNewsArticles({
        query: "football",
        category: "sports",
        country: "us",
        pageSize: 8
      });
    } catch (error) {
      console.warn("News API failed, falling back to RSS", error);
      articles = [];
    }
  }

  if (!articles.length) {
    try {
      const xmlText = await window.fetchWithCache(`${RSS_PROXY_URL}${encodeURIComponent("https://www.espn.com/espn/rss/news")}`, {
        cacheKey: `footballnews:rss`,
        ttl: 10 * 60 * 1000,
        retries: 2,
        responseType: "text",
        fallbackValue: ""
      });
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlText, "application/xml");
      const items = Array.from(doc.querySelectorAll("item")).slice(0, 8);
      articles = items.map((item) => ({
        title: item.querySelector("title")?.textContent || "Football update",
        description: item.querySelector("description")?.textContent?.replace(/<[^>]+>/g, "").trim() || "Fresh football coverage",
        url: item.querySelector("link")?.textContent || "football.html",
        publishedAt: item.querySelector("pubDate")?.textContent,
        urlToImage: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80"
      }));
    } catch (error) {
      console.warn("Football RSS fallback failed", error);
      articles = [];
    }
  }

  if (!articles.length) {
    newsGrid.innerHTML = '<div class="empty-state"><h3>Live football news is temporarily unavailable.</h3><p>Try again shortly for the latest stories.</p></div>';
    return;
  }

  newsGrid.innerHTML = articles.map(createFootballCard).join("");
}

loadFootballNews();
setInterval(loadFootballNews, 60000);