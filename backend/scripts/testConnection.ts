import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

async function testConnection() {
  const uri = process.env.MONGODB_URI!;
  const dbName = process.env.DB_NAME || "project2";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("Connected to MongoDB successfully");

    const db = client.db(dbName);
    const songsCollection = db.collection("songs");

    // Test a simple query like our GraphQL resolver would do
    const songs = await songsCollection.find({}).toArray();
    console.log(`Found ${songs.length} songs in database`);

    // Test the first song
    if (songs.length > 0) {
      const firstSong = songs[0];
      if (firstSong) {
        console.log("Sample song data:");
        console.log({
          id: firstSong._id?.toString(),
          title: firstSong.title,
          artist: firstSong.artist,
          genre: firstSong.genre
        });
      }
    }

    console.log("Database connection and query test PASSED");

  } catch (error) {
    console.error("Database test FAILED:", error);
  } finally {
    await client.close();
  }
}

testConnection();