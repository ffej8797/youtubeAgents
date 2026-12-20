import Parser from "rss-parser";

const parser = new Parser();

async function fetchGoogleNews() {
    const query = encodeURIComponent(
        "台灣 政治 OR 立法院 OR 行政院 OR 總統"
    );

    const url =
        `https://news.google.com/rss/search?q=${query}` +
        `&hl=zh-TW&gl=TW&ceid=TW:zh-Hant`;

    const feed = await parser.parseURL(url);

    return feed.items.map(item => ({
        source: "Google News",
        title: item.title || "",
        description: item.contentSnippet || "",
        url: item.link || "",
        publishedAt: item.pubDate || "",
    }));
}

async function fetchGDELT() {
    const params = new URLSearchParams({
        query: "Taiwan (politics OR parliament OR election OR government)",
        mode: "ArtList",
        format: "json",
        maxrecords: "50",
        sort: "DateDesc",
        timespan: "24h",
    });

    const response = await fetch(
        `https://api.gdeltproject.org/api/v2/doc/doc?${params}`
    );

    if (!response.ok) {
        throw new Error(`GDELT error: ${response.status}`);
    }

    const data = await response.json();

    return (data.articles || []).map(item => ({
        source: "GDELT",
        title: item.title || "",
        description: "",
        url: item.url || "",
        publishedAt: item.seendate || "",
        domain: item.domain || "",
    }));
}

function cleanArticles(articles) {
    const seen = new Set();

    return articles.filter(article => {
        if (!article.title || !article.url) return false;

        const normalized = article.title
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]/gu, "");

        if (seen.has(normalized)) return false;

        seen.add(normalized);
        return true;
    });
}

export async function collectNews() {
    const results = await Promise.allSettled([
        fetchGoogleNews(),
        fetchGDELT(),
    ]);

    const articles = results.flatMap(result =>
        result.status === "fulfilled" ? result.value : []
    );

    if (articles.length === 0) {
        throw new Error("所有新聞來源均無法取得資料");
    }

    const cleaned = cleanArticles(articles);

    return cleaned.slice(0, 100);
}