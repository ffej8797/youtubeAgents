
import { GoogleGenAI } from "@google/genai";
import { CONFIG } from "./config.js";
import "dotenv/config";

if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY");
}

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const MODEL =
    process.env.GEMINI_MODEL || "gemini-3.8-flash";

// JSON Schema
const topicSchema = {
    type: "object",
    properties: {
        topics: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    title: {
                        type: "string",
                    },
                    event_summary: {
                        type: "string",
                    },
                    background: {
                        type: "string",
                    },
                    political_impact: {
                        type: "string",
                    },
                    controversy: {
                        type: "string",
                    },
                    different_viewpoints: {
                        type: "array",
                        items: {
                            type: "string",
                        },
                    },
                    youtube_angle: {
                        type: "string",
                    },
                    importance_score: {
                        type: "integer",
                        minimum: 0,
                        maximum: 40,
                    },
                    trend_score: {
                        type: "integer",
                        minimum: 0,
                        maximum: 30,
                    },
                    video_potential_score: {
                        type: "integer",
                        minimum: 0,
                        maximum: 30,
                    },
                    total_score: {
                        type: "integer",
                        minimum: 0,
                        maximum: 100,
                    },
                    risk_level: {
                        type: "string",
                        enum: ["low", "medium", "high"],
                    },
                    verification_needed: {
                        type: "array",
                        items: {
                            type: "string",
                        },
                    },
                    related_articles: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                title: {
                                    type: "string",
                                },
                                source: {
                                    type: "string",
                                },
                                url: {
                                    type: "string",
                                },
                            },
                            required: [
                                "title",
                                "source",
                                "url",
                            ],
                        },
                    },
                },
                required: [
                    "title",
                    "event_summary",
                    "background",
                    "political_impact",
                    "controversy",
                    "different_viewpoints",
                    "youtube_angle",
                    "importance_score",
                    "trend_score",
                    "video_potential_score",
                    "total_score",
                    "risk_level",
                    "verification_needed",
                    "related_articles",
                ],
            },
        },
    },
    required: ["topics"],
};

const SYSTEM_PROMPT = `
你是一位專業的台灣政治新聞研究員。

你的工作是找出值得製作 YouTube 長影片的政治事件。

【頻道設定】

- 地區：Taiwan
- 類型：Politics
- 內容風格：Neutral
- 輸出語言：繁體中文
- 影片長度：8-15 分鐘

【分析任務】

1. 將多篇報導中相同的新聞事件合併。
2. 分析每個事件的政治背景。
3. 評估事件對台灣政治、經濟及社會的影響。
4. 分析不同政治立場及各方觀點。
5. 找出事件中值得深入研究的爭議。
6. 評估事件是否值得製作 YouTube 長影片。
7. 列出需要進一步查證的資訊。
8. 選出最值得研究的候選事件。

【客觀性要求】

- 不偏袒任何政黨或政治人物。
- 不得將政治人物的主張當成客觀事實。
- 區分已確認事實、媒體報導及未證實指控。
- 不得捏造新聞來源、文章標題及網址。
- 不同媒體報導同一事件時，必須合併。
- 不要為了湊足10個題目而降低品質。
- 不要只因政治人物互相批評就提高事件價值。

【評分標準】

重要性：0-40分
- 對台灣政治的影響
- 對民眾生活的影響
- 事件的長期影響

新聞熱度：0-30分
- 新聞報導數量
- 事件近期發展
- 社會關注程度

影片製作價值：0-30分
- 是否有深入研究空間
- 是否有不同觀點
- 是否適合製作8-15分鐘影片

total_score 必須等於三項分數相加。

請依照總分由高至低排序，最多輸出10個事件。
`;

export async function analyzeNews(articles) {

    if (!Array.isArray(articles) || articles.length === 0) {
        throw new Error("News articles cannot be empty");
    }

    console.log(`Analyzing ${articles.length} articles with ${MODEL}`);

    const newsData = articles.map((article, index) => ({
        id: index + 1,
        source: article.source,
        title: article.title,
        description: article.description,
        url: article.url,
        publishedAt: article.publishedAt,
        domain: article.domain || "",
    }));

    const response = await ai.models.generateContent({
        model: MODEL,

        contents: `
請分析以下新聞資料，找出今天最值得深入研究的台灣政治事件。

新聞資料：

${JSON.stringify(newsData)}
`,

        config: {
            systemInstruction: SYSTEM_PROMPT,

            responseMimeType: "application/json",

            responseJsonSchema: topicSchema,

            temperature: 0.2,

            maxOutputTokens: 12000,
        },
    });

    const output = response.text;

    if (!output) {
        throw new Error("Gemini returned empty response");
    }

    let result;

    try {
        result = JSON.parse(output);
    } catch (error) {
        console.error("Gemini JSON parsing failed:", output);
        throw new Error("Gemini returned invalid JSON");
    }

    if (!Array.isArray(result.topics)) {
        throw new Error("Invalid Gemini response structure");
    }

    // 驗證分數
    const topics = result.topics.map(topic => {

        const {
            importance_score,
            trend_score,
            video_potential_score,
            total_score,
        } = topic;

        if (
            importance_score < 0 ||
            importance_score > 40 ||
            trend_score < 0 ||
            trend_score > 30 ||
            video_potential_score < 0 ||
            video_potential_score > 30
        ) {
            throw new Error(`Invalid score: ${topic.title}`);
        }

        const calculatedScore =
            importance_score +
            trend_score +
            video_potential_score;

        if (calculatedScore !== total_score) {
            throw new Error(`Score mismatch: ${topic.title}`);
        }

        return topic;
    });

    // 排序並取前10名
    const selectedTopics = topics
        .sort((a, b) => b.total_score - a.total_score)
        .slice(0, CONFIG.ai.maxTopics);

    console.log(`Gemini selected ${selectedTopics.length} topics`);

    return selectedTopics;
}
