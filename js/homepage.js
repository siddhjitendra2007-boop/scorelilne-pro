document.addEventListener("DOMContentLoaded", async () => {
    const headlineItems = document.querySelectorAll(".headline-list .headline-item");
    const mainNewsCard = document.querySelector(".main-news");
    const sideNewsCards = document.querySelectorAll(".side-news .small-news");
    const upcomingCards = document.querySelectorAll(".upcoming-grid .upcoming-card");

    if (!headlineItems.length && !mainNewsCard && !sideNewsCards.length && !upcomingCards.length) {
        return;
    }

    const fixturesApiUrl = "https://www.thesportsdb.com/api/v1/json/123/eventsnextleague.php?id=4328";
    const rssProxyUrl = "https://api.allorigins.win/raw?url=";
    const rssFeedUrl = "https://www.espn.com/espn/rss/news";

    const fallbackNews = [
        {
            title: "Live sports update from the latest headlines",
            description: "Breaking football and cricket stories are being refreshed from live feeds.",
            urlToImage: "images/football.jpg"
        },
        {
            title: "Live cricket update from the latest action",
            description: "Recent match developments are being pulled in from live coverage.",
            urlToImage: "images/cricket.jpg"
        },
        {
            title: "Live matchday highlights from top competitions",
            description: "The latest key moments are being updated from live sports sources.",
            urlToImage: "images/tennis.jpg"
        }
    ];

    const fallbackMatches = [
        {
            homeTeam: "Live fixture",
            awayTeam: "Live fixture",
            venue: "Updated from live data",
            date: "2026-08-21",
            time: "19:00"
        },
        {
            homeTeam: "Live fixture",
            awayTeam: "Live fixture",
            venue: "Updated from live data",
            date: "2026-08-22",
            time: "16:30"
        },
        {
            homeTeam: "Live fixture",
            awayTeam: "Live fixture",
            venue: "Updated from live data",
            date: "2026-08-23",
            time: "15:00"
        }
    ];

    const hasNewsApi = typeof window.fetchNewsArticles === "function";

    async function fetchSportsNews() {
        if (hasNewsApi) {
            try {
                return await window.fetchNewsArticles({
                    query: "sports",
                    category: "sports",
                    country: "us",
                    pageSize: 6
                });
            } catch (error) {
                console.warn("News API fetch failed", error);
            }
        }

        return await fetchRssFeed();
    }

    const fetchJsonWithFallback = async (url, fallbackUrl = null) => {
        const candidates = fallbackUrl ? [url, fallbackUrl] : [url];
        for (const candidate of candidates) {
            try {
                const data = await window.fetchWithCache(candidate, {
                    cacheKey: `homepage:${candidate}`,
                    ttl: 10 * 60 * 1000,
                    retries: 2,
                    responseType: "json",
                    fallbackValue: null,
                    headers: {}
                });
                if (data) return data;
            } catch (error) {
                console.warn("Feed fetch failed", candidate, error);
            }
        }
        return null;
    };

    const fetchRssFeed = async () => {
        try {
            const xmlText = await window.fetchWithCache(`${rssProxyUrl}${encodeURIComponent(rssFeedUrl)}`, {
                cacheKey: `homepage:rss:${rssFeedUrl}`,
                ttl: 10 * 60 * 1000,
                retries: 2,
                responseType: "text",
                fallbackValue: ""
            });
            if (!xmlText) return [];
            const parser = new DOMParser();
            const doc = parser.parseFromString(xmlText, "application/xml");
            return Array.from(doc.querySelectorAll("item")).slice(0, 6).map((item) => ({
                title: window.safeText(item.querySelector("title")?.textContent, "Live sports update"),
                description: window.safeText(item.querySelector("description")?.textContent?.replace(/<[^>]+>/g, "").trim(), "Latest sports update"),
                url: window.safeText(item.querySelector("link")?.textContent, "news.html"),
                source: { name: "Live feed" },
                urlToImage: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80"
            }));
        } catch (error) {
            console.warn("RSS feed failed", error);
            return [];
        }
    };

    const shortenText = (text, maxLength = 90) => {
        if (!text) return "";
        return text.length > maxLength ? `${text.substring(0, maxLength - 1).trimEnd()}…` : text;
    };

    const formatMatchDate = (dateString, timeString) => {
        if (!dateString) return "Upcoming fixture";
        const date = new Date(`${dateString}T${timeString || "00:00"}`);
        if (Number.isNaN(date.getTime())) return dateString;
        return date.toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" }) + ` • ${date.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}`;
    };

    try {
        const [newsData, fixturesData] = await Promise.all([
            fetchSportsNews(),
            fetchJsonWithFallback(fixturesApiUrl, `${rssProxyUrl}${encodeURIComponent(fixturesApiUrl)}`)
        ]);

        let articles = Array.isArray(newsData)
            ? newsData
            : (newsData && Array.isArray(newsData.articles) ? newsData.articles : []);

        if (!articles.length) {
            articles = await fetchRssFeed();
        }

        const fixtures = (fixturesData && Array.isArray(fixturesData.events) ? fixturesData.events : []).filter(Boolean);

        if (headlineItems.length) {
            const topHeadlines = articles.slice(0, 3);
            topHeadlines.forEach((article, index) => {
                const item = headlineItems[index];
                if (!item) return;
                const title = article.title || fallbackNews[index]?.title || "Latest sports update";
                item.querySelector("h3").textContent = shortenText(title, 90);
                item.querySelector("span").textContent = `${new Date(article.publishedAt || Date.now()).toLocaleDateString("en", { month: "short", day: "numeric" })} • ${article.source?.name || "Sports update"}`;
            });
        }

        if (mainNewsCard) {
            const featured = articles[0] || fallbackNews[0];
            const image = mainNewsCard.querySelector("img");
            const title = mainNewsCard.querySelector("h3");
            const text = mainNewsCard.querySelector("p");
            const link = mainNewsCard.querySelector("a");

            if (image) {
                image.src = featured.urlToImage || featured.urlToImage || "images/football.jpg";
                image.alt = featured.title || "Featured sports news";
            }
            if (title) title.textContent = shortenText(featured.title || fallbackNews[0].title, 95);
            if (text) text.textContent = shortenText(featured.description || fallbackNews[0].description, 160);
            if (link) link.href = featured.url || "football.html";
        }

        if (sideNewsCards.length) {
            const sideArticles = articles.slice(1, 3);
            sideNewsCards.forEach((card, index) => {
                const article = sideArticles[index] || fallbackNews[index + 1];
                const image = card.querySelector("img");
                const title = card.querySelector("h4");
                if (image) {
                    image.src = article.urlToImage || "images/cricket.jpg";
                    image.alt = article.title || "Sports update";
                }
                if (title) title.textContent = shortenText(article.title || article.description || "Sports update", 100);
            });
        }

        if (upcomingCards.length) {
            const matches = fixtures.slice(0, 3);
            upcomingCards.forEach((card, index) => {
                const match = matches[index] || fallbackMatches[index];
                if (!match) return;
                const dateEl = card.querySelector(".match-date");
                const teamsEl = card.querySelector(".teams");
                const venueEl = card.querySelector("p");
                const buttonEl = card.querySelector("button");

                if (dateEl) {
                    dateEl.textContent = formatMatchDate(match.dateEvent || match.date, match.strTime || match.time);
                }
                if (teamsEl) {
                    teamsEl.innerHTML = `<h3>${match.strHomeTeam || match.homeTeam}</h3><span>VS</span><h3>${match.strAwayTeam || match.awayTeam}</h3>`;
                }
                if (venueEl) {
                    venueEl.textContent = `${match.strVenue || match.venue || "Upcoming fixture"}`;
                }
                if (buttonEl) {
                    buttonEl.textContent = "View fixture";
                }
            });
        }
    } catch (error) {
        console.error("Homepage API load failed", error);
        if (headlineItems.length) {
            headlineItems.forEach((item, index) => {
                const article = fallbackNews[index];
                if (!article) return;
                item.querySelector("h3").textContent = shortenText(article.title, 90);
                item.querySelector("span").textContent = "Live update • Sports desk";
            });
        }
        if (mainNewsCard) {
            const image = mainNewsCard.querySelector("img");
            const title = mainNewsCard.querySelector("h3");
            const text = mainNewsCard.querySelector("p");
            if (image) image.src = "images/football.jpg";
            if (title) title.textContent = fallbackNews[0].title;
            if (text) text.textContent = fallbackNews[0].description;
        }
        if (sideNewsCards.length) {
            sideNewsCards.forEach((card, index) => {
                const article = fallbackNews[index + 1];
                if (!article) return;
                const image = card.querySelector("img");
                const title = card.querySelector("h4");
                if (image) image.src = index === 0 ? "images/cricket.jpg" : "images/tennis.jpg";
                if (title) title.textContent = article.title;
            });
        }
        if (upcomingCards.length) {
            upcomingCards.forEach((card, index) => {
                const match = fallbackMatches[index];
                if (!match) return;
                const dateEl = card.querySelector(".match-date");
                const teamsEl = card.querySelector(".teams");
                const venueEl = card.querySelector("p");
                const buttonEl = card.querySelector("button");
                if (dateEl) dateEl.textContent = `${match.date} • ${match.time}`;
                if (teamsEl) teamsEl.innerHTML = `<h3>${match.homeTeam}</h3><span>VS</span><h3>${match.awayTeam}</h3>`;
                if (venueEl) venueEl.textContent = match.venue;
                if (buttonEl) buttonEl.textContent = "View fixture";
            });
        }

        if (hasNewsApi) {
            setInterval(async () => {
                try {
                    const refreshedArticles = await fetchSportsNews();
                    const articles = Array.isArray(refreshedArticles)
                        ? refreshedArticles
                        : (refreshedArticles && Array.isArray(refreshedArticles.articles) ? refreshedArticles.articles : []);

                    if (articles.length) {
                        const topHeadlines = articles.slice(0, 3);
                        topHeadlines.forEach((article, index) => {
                            const item = headlineItems[index];
                            if (!item) return;
                            item.querySelector("h3").textContent = shortenText(article.title || fallbackNews[index]?.title || "Live sports update", 90);
                            item.querySelector("span").textContent = `${new Date(article.publishedAt || Date.now()).toLocaleDateString("en", { month: "short", day: "numeric" })} • ${article.source?.name || "Sports update"}`;
                        });

                        const featured = articles[0] || fallbackNews[0];
                        const image = mainNewsCard.querySelector("img");
                        const title = mainNewsCard.querySelector("h3");
                        const text = mainNewsCard.querySelector("p");
                        const link = mainNewsCard.querySelector("a");

                        if (image) {
                            image.src = featured.urlToImage || "images/football.jpg";
                            image.alt = featured.title || "Featured sports news";
                        }
                        if (title) title.textContent = shortenText(featured.title || fallbackNews[0].title, 95);
                        if (text) text.textContent = shortenText(featured.description || fallbackNews[0].description, 160);
                        if (link) link.href = featured.url || "football.html";

                        const sideArticles = articles.slice(1, 3);
                        sideNewsCards.forEach((card, index) => {
                            const article = sideArticles[index] || fallbackNews[index + 1];
                            const image = card.querySelector("img");
                            const title = card.querySelector("h4");
                            if (image) {
                                image.src = article.urlToImage || "images/cricket.jpg";
                                image.alt = article.title || "Sports update";
                            }
                            if (title) title.textContent = shortenText(article.title || article.description || "Sports update", 100);
                        });
                    }
                } catch (refreshError) {
                    console.warn("Homepage news refresh failed", refreshError);
                }
            }, 60000);
        }
    }
});
