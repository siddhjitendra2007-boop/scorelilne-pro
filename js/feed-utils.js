(function (global) {
    const CACHE_PREFIX = "scoreline-cache:";
    const DEFAULT_TTL_MS = 15 * 60 * 1000;

    function getCacheKey(cacheKey) {
        return `${CACHE_PREFIX}${cacheKey}`;
    }

    function readCache(cacheKey) {
        try {
            const raw = localStorage.getItem(cacheKey);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === "object" ? parsed : null;
        } catch (error) {
            console.warn("Cache read failed", error);
            return null;
        }
    }

    function writeCache(cacheKey, data, ttl) {
        try {
            localStorage.setItem(cacheKey, JSON.stringify({ data, timestamp: Date.now(), ttl }));
        } catch (error) {
            console.warn("Cache write failed", error);
        }
    }

    function delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    const NEWS_API_KEY = "70adff75750c4c6bb13f9218238f7398"; // Replace this with your News API key
    const NEWS_API_URL_BASE = "https://newsapi.org/v2/top-headlines";
    const DEFAULT_NEWS_COUNTRY = "us";

    function buildNewsApiUrl(options = {}) {
        const {
            query = "sports",
            pageSize = 6,
            category = "sports",
            country = DEFAULT_NEWS_COUNTRY,
        } = options;

        if (!NEWS_API_KEY || NEWS_API_KEY === "70adff75750c4c6bb13f9218238f7398") {
            throw new Error("Missing News API key. Set NEWS_API_KEY in js/feed-utils.js before using live news.");
        }

        const params = new URLSearchParams();
        params.set("apiKey", NEWS_API_KEY);
        if (query) params.set("q", query);
        if (category) params.set("category", category);
        if (country) params.set("country", country);
        params.set("pageSize", String(pageSize));
        params.set("language", "en");

        return `${NEWS_API_URL_BASE}?${params.toString()}`;
    }

    async function fetchNewsArticles(options = {}) {
        const { query = "sports", pageSize = 6, category = "sports", country = DEFAULT_NEWS_COUNTRY } = options;
        const url = buildNewsApiUrl({ query, pageSize, category, country });
        const cacheKey = `newsapi:${query}:${category}:${pageSize}:${country}`;

        const data = await fetchWithCache(url, {
            cacheKey,
            ttl: 60 * 1000,
            retries: 2,
            responseType: "json",
            fallbackValue: null,
        });

        if (!data || !Array.isArray(data.articles) || !data.articles.length) {
            throw new Error("News API did not return valid articles");
        }

        return data.articles.map((article) => ({
            title: safeText(article.title, "Sports update"),
            description: safeText(article.description || article.content, "Latest sports story"),
            url: safeText(article.url, "#"),
            source: article.source?.name || "Sports news",
            urlToImage: safeImageUrl(article.urlToImage, "images/football.jpg"),
            publishedAt: article.publishedAt,
        }));
    }

    function buildCandidateUrls(url) {
        if (typeof url !== "string" || !url.trim()) return [];
        const trimmed = url.trim();
        // If already proxied, return as-is
        if (trimmed.includes("r.jina.ai") || trimmed.includes("api.rss2json.com") || trimmed.includes("/api/proxy")) return [trimmed];

        // Local dev proxy (your machine)
        const localProxy = `http://127.0.0.1:3000/proxy?url=${encodeURIComponent(trimmed)}`;
        // Production serverless proxy (deploy this repo to Vercel/Netlify and set PRODUCTION_PROXY accordingly)
        const PRODUCTION_PROXY = window.__SCORELINE_PROXY__ || "https://YOUR_DEPLOYED_PROXY_DOMAIN/api/proxy?url=";

        const jinaProxy = `https://r.jina.ai/http://${trimmed.replace(/^https?:\/\//, "")}`;
        return [localProxy, `${PRODUCTION_PROXY}${encodeURIComponent(trimmed)}`, trimmed, jinaProxy];
    }

    async function fetchWithCache(url, options = {}) {
        const {
            cacheKey = url,
            ttl = DEFAULT_TTL_MS,
            retries = 2,
            responseType = "json",
            fallbackValue = null,
            headers = {},
            ...fetchOptions
        } = options;

        const cacheEntryKey = getCacheKey(cacheKey);
        const cached = readCache(cacheEntryKey);
        if (cached && Date.now() - cached.timestamp < (cached.ttl || ttl)) {
            return cached.data;
        }

        const candidateUrls = buildCandidateUrls(url);
        let lastError = null;

        for (let attempt = 0; attempt <= retries; attempt += 1) {
            for (const candidateUrl of candidateUrls) {
                try {
                    const response = await fetch(candidateUrl, {
                        cache: "no-store",
                        headers,
                        ...fetchOptions
                    });

                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}`);
                    }

                    const text = await response.text();
                    let parsed = text;

                    if (responseType === "json") {
                        try {
                            parsed = JSON.parse(text);
                        } catch (error) {
                            parsed = fallbackValue;
                        }
                    }

                    writeCache(cacheEntryKey, parsed, ttl);
                    return parsed;
                } catch (error) {
                    lastError = error;
                }
            }

            if (attempt < retries) {
                await delay(500 * (attempt + 1));
            }
        }

        if (cached) {
            return cached.data;
        }

        if (fallbackValue !== null) {
            return fallbackValue;
        }

        throw lastError || new Error("Request failed");
    }

    function safeText(value, fallback = "") {
        if (typeof value !== "string") return fallback;
        const trimmed = value.trim();
        return trimmed || fallback;
    }

    function safeImageUrl(value, fallback = "") {
        if (typeof value !== "string" || !value.trim()) return fallback;
        return value;
    }

    global.fetchWithCache = fetchWithCache;
    global.fetchNewsArticles = fetchNewsArticles;
    global.safeText = safeText;
    global.safeImageUrl = safeImageUrl;
})(window);
