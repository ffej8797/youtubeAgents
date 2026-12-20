import { NewsResearch } from "../../database/index.js";
import { getTaiwanDate } from "../utils.js";
import { analyzeNews } from "../newsResearch/analyzer.js";
import { collectNews } from "../newsResearch/collector.js";

export async function newsResearch(res) {
    const startTime = Date.now();

    try {
        console.log("Agent 01 started");

        // Step 1：蒐集新聞
        const articles = await collectNews();

        console.log(`Collected ${articles.length} articles`);

        // Step 2：AI 分析新聞
        const topics = await analyzeNews(articles);

        if (topics.length === 0) {
            throw new Error("沒有產生候選新聞主題");
        }

        // Step 3：驗證分數
        for (const topic of topics) {
            const calculatedScore =
                topic.importance_score +
                topic.trend_score +
                topic.video_potential_score;

            if (
                calculatedScore !== topic.total_score ||
                topic.importance_score < 0 ||
                topic.importance_score > 40 ||
                topic.trend_score < 0 ||
                topic.trend_score > 30 ||
                topic.video_potential_score < 0 ||
                topic.video_potential_score > 30
            ) {
                throw new Error(`評分格式錯誤：${topic.title}`);
            }
        }

        // Step 4：儲存結果
        const date = getTaiwanDate();

        const result = {
            agent: "News Research Agent",
            date,
            region: "Taiwan",
            category: "Politics",
            articleCount: articles.length,
            topicCount: topics.length,
            topics,
            status: "completed",
            createdAt: new Date(),
            executionTime: Date.now() - startTime,
        };

        await NewsResearch.insertOne(result)

        console.log("Agent 01 completed");

        return res.json({
            success: true,
            date,
            articleCount: articles.length,
            topicCount: topics.length,
            executionTime: Date.now() - startTime,
        });

    } catch (error) {
        console.error("Agent 01 failed:", error);

        return res.status(500).json({
            success: false,
            error: error.message,
        });
    }
}

