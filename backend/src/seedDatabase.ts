import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

// Your existing songs data (you'll need to update the image paths to URLs or keep them as they are)
const songsData = [
  {
    title: "Golden",
    artist: "HUNTR/X, Ejae, AUDREY NUNA, REI AMI, KPop Demon Hunters Cast",
    album: "KPop Demon Hunters Soundtrack",
    duration: "3:40",
    genre: "K-pop",
    cover: "/src/assets/golden.jpg", // You might want to update these to absolute URLs
  },
  {
    title: "Maskulin",
    artist: "Ylva",
    album: "Maskulin",
    duration: "3:20",
    genre: "Pop",
    cover: "/src/assets/maskulin.jpg",
  },
  {
    title: "Lose Control",
    artist: "Kygo & Ava Max",
    album: "Lose Control",
    duration: "3:30",
    genre: "EDM",
    cover: "/src/assets/loseControl.jpg",
  },
  {
    title: "Nights Like This",
    artist: "The Kid LAROI",
    album: "Nights Like This",
    duration: "2:50",
    genre: "Pop",
    cover: "/src/assets/nightsLikeThis.jpg",
  },
  {
    title: "BMF",
    artist: "SZA",
    album: "BMF",
    duration: "4:00",
    genre: "R&B",
    cover: "/src/assets/BMF.jpg",
  },
  {
    title: "Nobody Gets Me",
    artist: "May",
    album: "Nobody Gets Me",
    duration: "3:40",
    genre: "Indie Pop",
    cover: "/src/assets/nobodyGetsMe.jpg",
  },
  {
    title: "Ordinary",
    artist: "Alex Warren",
    album: "Ordinary",
    duration: "3:20",
    genre: "Pop",
    cover: "/src/assets/ordinary.jpg",
  },
  {
    title: "Die With A Smile",
    artist: "Lady Gaga & Bruno Mars",
    album: "Die With A Smile",
    duration: "4:10",
    genre: "Pop",
    cover: "/src/assets/dieWithASmile.jpg",
  },
  {
    title: "Manchild",
    artist: "Sabrina",
    album: "Manchild",
    duration: "3:00",
    genre: "Pop",
    cover: "/src/assets/manchild.jpg",
  },
  {
    title: "Beautiful Things",
    artist: "Benson Boone",
    album: "Beautiful Things",
    duration: "3:50",
    genre: "Pop",
    cover: "/src/assets/beautifulThings.jpg",
  },
];

async function seedDatabase() {
  const uri = process.env.MONGODB_URI!;
  const dbName = process.env.DB_NAME || "project2";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const db = client.db(dbName);
    const songsCollection = db.collection("songs");

    // Clear existing songs
    await songsCollection.deleteMany({});
    console.log("Cleared existing songs");

    // Insert new songs
    const result = await songsCollection.insertMany(songsData);
    console.log(`Inserted ${result.insertedCount} songs`);

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await client.close();
  }
}

seedDatabase();