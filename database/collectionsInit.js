import { connectDB } from "./connectDB.js";
export const NewsResearchInit = async () => {
    const db = await connectDB();
    return db.collection("NewsResearch");
};