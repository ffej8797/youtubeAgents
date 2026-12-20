import express from "express";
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
});

export default app;