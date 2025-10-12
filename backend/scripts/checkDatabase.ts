import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

async function checkDatabase() {
  const uri = process.env.MONGODB_URI!;
  const dbName = process.env.DB_NAME || "project2";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const db = client.db(dbName);
    const songsCollection = db.collection("songs");

    // Count total songs
    const totalSongs = await songsCollection.countDocuments();
    console.log(`Total songs in database: ${totalSongs}`);

    // Get all songs
    const songs = await songsCollection.find({}).toArray();
    console.log("\nSongs in database:");
    songs.forEach((song, index) => {
      console.log(`${index + 1}. ${song.title} by ${song.artist} (${song.genre})`);
    });

    // Check collections in database
    const collections = await db.listCollections().toArray();
    console.log(`\nCollections in database: ${collections.map(c => c.name).join(', ')}`);

  } catch (error) {
    console.error("Error checking database:", error);
  } finally {
    await client.close();
  }
}

checkDatabase();