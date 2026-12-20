import express from "express";
import { collectNews } from "./newsResearch/collector.js";
import { analyzeNews } from "./newsResearch/analyzer.js";
import { NewsResearch } from "../database/index.js";
import { getTaiwanDate } from "./utils.js";
import { newsResearch } from "./newsResearch/newsResearch.js";
import { hello } from "./hello.js";

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  console.log('Method:', req.method);
  console.log('Body:', JSON.stringify(req.body, null, 2));
  next();
});

app.get("/", (req, res) => {
    hello(res)
});

app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        agent: "News Research Agent",
    });
});

app.post("/run", async (req, res) => {
    await newsResearch(res)
    // const startTime = Date.now();

    // try {
    //     console.log("Agent 01 started");

    //     // Step 1：蒐集新聞
    //     const articles = await collectNews();

    //     console.log(`Collected ${articles.length} articles`);

    //     // Step 2：AI 分析新聞
    //     const topics = await analyzeNews(articles);

    //     if (topics.length === 0) {
    //         throw new Error("沒有產生候選新聞主題");
    //     }

    //     // Step 3：驗證分數
    //     for (const topic of topics) {
    //         const calculatedScore =
    //             topic.importance_score +
    //             topic.trend_score +
    //             topic.video_potential_score;

    //         if (
    //             calculatedScore !== topic.total_score ||
    //             topic.importance_score < 0 ||
    //             topic.importance_score > 40 ||
    //             topic.trend_score < 0 ||
    //             topic.trend_score > 30 ||
    //             topic.video_potential_score < 0 ||
    //             topic.video_potential_score > 30
    //         ) {
    //             throw new Error(`評分格式錯誤：${topic.title}`);
    //         }
    //     }

    //     // Step 4：儲存結果
    //     const date = getTaiwanDate();

    //     const result = {
    //         agent: "News Research Agent",
    //         date,
    //         region: "Taiwan",
    //         category: "Politics",
    //         articleCount: articles.length,
    //         topicCount: topics.length,
    //         topics,
    //         status: "completed",
    //         createdAt: new Date(),
    //         executionTime: Date.now() - startTime,
    //     };

    //     await NewsResearch.insertOne(result)

    //     console.log("Agent 01 completed");

    //     res.json({
    //         success: true,
    //         date,
    //         articleCount: articles.length,
    //         topicCount: topics.length,
    //         executionTime: Date.now() - startTime,
    //     });

    // } catch (error) {
    //     console.error("Agent 01 failed:", error);

    //     res.status(500).json({
    //         success: false,
    //         error: error.message,
    //     });
    // }
});

export default app;

// const PORT = process.env.PORT || 8080;

// app.listen(PORT, () => {
//     console.log(`News Research Agent running on ${PORT}`);
// });