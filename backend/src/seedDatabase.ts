import { MongoClient } from "mongodb";
import dotenv from "dotenv";

// Define image paths as strings for database seeding (with Vite base path)
const ordinary = "/project2/assets/ordinary.jpg";
const loseControl = "/project2/assets/loseControl.jpg";
const golden = "/project2/assets/golden.jpg";
const nightsLikeThis = "/project2/assets/nightsLikeThis.jpg";
const manchild = "/project2/assets/manchild.jpg";
const BMF = "/project2/assets/BMF.jpg";
const maskulin = "/project2/assets/maskulin.jpg";
const nobodyGetsMe = "/project2/assets/nobodyGetsMe.jpg";
const dieWithASmile = "/project2/assets/dieWithASmile.jpg";
const beautifulThings = "/project2/assets/beautifulThings.jpg";
const jump = "/project2/assets/jump.jpg";
const ye = "/project2/assets/ye.jpg";
const eternity = "/project2/assets/eternity.jpg";
const cutTheShit = "/project2/assets/cutTheShit.jpg";
const comeOver = "/project2/assets/comeOver.jpg";
const espresso = "/project2/assets/espresso.jpg";
const cloudNine = "/project2/assets/cloudNine.jpg";
const aStarIsBorn = "/project2/assets/aStarIsBorn.jpg";
const theStranger = "/project2/assets/theStranger.jpg";
const pianoMan = "/project2/assets/pianoMan.jpg";

dotenv.config();

// Your existing songs data (you'll need to update the image paths to URLs or keep them as they are)
const songsData = [
   {
    id: 1,
    title: "Maskulin",
    artist: "Ylva",
    album: "Maskulin",
    duration: "3:20",
    genre: "Pop",
    cover: maskulin,
  },
  {
    id: 2,
    title: "Golden",
    artist: "HUNTR/X",
    album: "KPop Demon Hunters Soundtrack",
    duration: "3:40",
    genre: "K-pop",
    cover: golden,
  },

  {
    id: 3,
    title: "Lose Control",
    artist: "Kygo",
    album: "Lose Control",
    duration: "3:30",
    genre: "EDM",
    cover: loseControl,
  },
  {
    id: 4,
    title: "Nights Like This",
    artist: "The Kid LAROI",
    album: "Nights Like This",
    duration: "2:50",
    genre: "Pop",
    cover: nightsLikeThis,
  },
  {
    id: 5,
    title: "BMF",
    artist: "SZA",
    album: "BMF",
    duration: "4:00",
    genre: "R&B",
    cover: BMF,
  },
  {
    id: 6,
    title: "Nobody Gets Me",
    artist: "May",
    album: "Nobody Gets Me",
    duration: "3:40",
    genre: "Indie Pop",
    cover: nobodyGetsMe,
  },
  {
    id: 7,
    title: "Ordinary",
    artist: "Alex Warren",
    album: "Ordinary",
    duration: "3:20",
    genre: "Pop",
    cover: ordinary,
  },
  {
    id: 8,
    title: "Die With A Smile",
    artist: "Lady Gaga",
    album: "Die With A Smile",
    duration: "4:10",
    genre: "Pop",
    cover: dieWithASmile,
  },
  {
    id: 9,
    title: "Manchild",
    artist: "Sabrina",
    album: "Manchild",
    duration: "3:00",
    genre: "Pop",
    cover: manchild,
  },
  {
    id: 10,
    title: "Beautiful Things",
    artist: "Benson Boone",
    album: "Beautiful Things",
    duration: "3:50",
    genre: "Pop",
    cover: beautifulThings,
  },
  {
    id: 11,
    title: "Eternity",
    artist: "Alex Warren",
    album: "You'll Be Alright, Kid",
    duration: "3:09",
    genre: "Pop",
    cover: eternity,
  },
  {
    id: 13,
    title: "JUMP",
    artist: "BLACKPINK",
    album: "JUMP",
    duration: "2:44",
    genre: "K-pop",
    cover: jump,
  },
  {
    id: 14,
    title: "Ghost Town",
    artist: "Kanye West",
    album: "Ye",
    duration: "4:31",
    genre: "Hip-Hop",
    cover: ye,
  },
  {
    id: 12,
    title: "How It's Done",
    artist: "HUNTR/X",
    album: "KPop Demon Hunters Soundtrack",
    duration: "2:56",
    genre: "K-pop",
    cover: golden,
  },
  {
    id: 13,
    title: "Cut the shit",
    artist: "Ylva",
    album: "Cut the shit",
    duration: "2:33",
    genre: "Pop",
    cover: cutTheShit,
  },
  {
    id: 14,
    title: "Come over",
    artist: "May",
    album: "Come over",
    duration: "2:34",
    genre: "Indie Pop",
    cover: comeOver,
  },
  {
    id: 15,
    title: "Espresso",
    artist: "Sabrina",
    album: "Espresso",
    duration: "2:55",
    genre: "Pop",
    cover: espresso,
  },
  {
    id: 16,
    title: "Violent crimes",
    artist: "Kanye West",
    album: "Ye",
    duration: "3:35",
    genre: "Hip-Hop",
    cover: ye,
  },
  {
    id: 17,
    title: "Stole the show",
    artist: "Kygo",
    album: "Clou Nine",
    duration: "3:43",
    genre: "EDM",
    cover: cloudNine,
  },
  {
    id: 18,
    title: "Always remember us this way",
    artist: "Lady Gaga",
    album: "A star is born",
    duration: "3:30",
    genre: "Soft Rock",
    cover: aStarIsBorn,
  },
  {
    id: 19,
    title: "She's Always A Woman",
    artist: "Billy Joel",
    album: "The Stranger",
    duration: "3:21",
    genre: "Soft Rock",
    cover: theStranger,
  },
  {
    id: 20,
    title: "Piano Man",
    artist: "Billy Joel",
    album: "Piano Man",
    duration: "5:39",
    genre: "Soft Rock",
    cover: pianoMan,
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