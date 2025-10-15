import express from "express";
import cors from "cors";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const uri = process.env.MONGODB_URI!;
const dbName = process.env.DB_NAME || "project2";
const client = new MongoClient(uri);

async function start() {
  await client.connect();
  const db = client.db(dbName);
  const items = db.collection("items");

  app.get("/api/items", async (_req, res) => {
    const docs = await items.find({}).toArray();
    res.json(docs);
  });

  app.post("/api/items", async (req, res) => {
    const result = await items.insertOne(req.body);
    res.json({ insertedId: result.insertedId });
  });

  const port = Number(process.env.PORT) || 3001;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
}

start().catch(err => {
  console.error("Failed to start:", err);
  process.exit(1);
});

