import { MongoClient } from "mongodb";
import "dotenv/config";

const uri = process.env.MONGODB_URI;
// const uri = "mongodb+srv://cchsiaojeff_db_user:Ldt26VVjg2WGjyUP@cluster0.pr6gvyo.mongodb.net/";
const client = new MongoClient(uri);
let db;

export async function connectDB() {
    if (db) return db;

    await client.connect();

    db = client.db("YoutubeAgent");

    return db;
}