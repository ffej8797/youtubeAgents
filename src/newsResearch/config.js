export const CONFIG = {
    timezone: "Asia/Taipei",

    news: {
        maxArticles: 100,

        googleNews: {
            enabled: true,
            query: "台灣 政治 OR 立法院 OR 行政院 OR 總統",
        },

        gdelt: {
            enabled: true,
            query: "Taiwan (politics OR parliament OR election OR government)",
            timespan: "24h",
        },
    },

    ai: {
        model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
        maxTopics: 10,
    },

    channel: {
        region: "Taiwan",
        category: "Politics",
        style: "Neutral",
        language: "Chinese",
        videoType: "Long-form",
    },
};