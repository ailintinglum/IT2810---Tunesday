import dotenv from "dotenv";
import { MongoClient } from "mongodb";
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { typeDefs } from "./schema";
import { resolvers, type Context, type Song } from "./resolvers";

dotenv.config();

async function start() {
  const uri = process.env.MONGODB_URI!;
  const dbName = process.env.DB_NAME || "project2";
  const port = Number(process.env.PORT) || 3001;

  const client = new MongoClient(uri);
  await client.connect();

  const db = client.db(dbName);
  const songsCollection = db.collection<Song>("songs");

  const server = new ApolloServer<Context>({ typeDefs, resolvers });

  const { url } = await startStandaloneServer(server, {
    listen: { port },
    context: async (): Promise<Context> => ({ db, songsCollection }),
  });

  console.log(`Server ready at: ${url}`);
}

start().catch((err) => {
  console.error("Failed to start Apollo Server:", err);
});
