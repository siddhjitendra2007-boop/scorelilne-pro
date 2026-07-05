const RSS_PROXY_URL = "https://api.allorigins.win/raw?url=";

function createArticleMarkup(article) {
    return `
        <div class="main-news">
            <img src="${article.urlToImage || 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80'}" alt="${article.title || 'Sports update'}">
            <div class="news-content">
                <span class="news-tag">${article.source || 'Live sports feed'}</span>
                <h2>${article.title || 'Latest sports update'}</h2>
                <p>${article.description || 'Fresh updates from the latest matchday action.'}</p>
                <a href="${article.url || 'news.html'}" target="_blank" rel="noreferrer">
                    Read Full Story →
                </a>
            </div>
        </div>
    `;
}

function parseRssItems(xmlText) {
    if (!xmlText) return [];
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, "application/xml");
    const items = Array.from(doc.querySelectorAll("item"));

    return items.slice(0, 6).map((item) => {
        const title = item.querySelector("title")?.textContent || "Sports update";
        const description = item.querySelector("description")?.textContent || "Live sports update";
        const link = item.querySelector("link")?.textContent || "news.html";
        return {
            title,
            description: description.replace(/<[^>]+>/g, "").trim(),
            url: link,
            source: "Live feed",
            urlToImage: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80"
        };
    });
}

async function loadSportsNews() {
    const container = document.getElementById("news-container");
    if (!container) return;

    container.innerHTML = "<h2>Loading Sports News...</h2>";

    let articles = [];

    if (typeof window.fetchNewsArticles === "function") {
        try {
            articles = await window.fetchNewsArticles({
                query: "sports",
                category: "sports",
                country: "us",
                pageSize: 6
            });
        } catch (error) {
            console.warn("News API failed, falling back to RSS", error);
            articles = [];
        }
    }

    if (!articles.length) {
        try {
            const xmlText = await window.fetchWithCache(`${RSS_PROXY_URL}${encodeURIComponent("https://www.espn.com/espn/rss/news")}`, {
                cacheKey: `news:rss`,
                ttl: 10 * 60 * 1000,
                retries: 2,
                responseType: "text",
                fallbackValue: ""
            });
            articles = parseRssItems(xmlText);
        } catch (error) {
            console.warn("RSS fallback failed", error);
        }
    }

    if (!articles.length) {
        container.innerHTML = "<h3>Unable to load news right now. Please try again shortly.</h3>";
        return;
    }

    container.innerHTML = articles.map(createArticleMarkup).join("");
}

loadSportsNews();
setInterval(loadSportsNews, 60000);