import dotenv from "dotenv";
import { MongoClient } from "mongodb";
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { typeDefs } from "./schema";
import { resolvers, type Context } from "./resolvers";
import type { Song } from "./types";

/**
 * This file initializes the backend and loads environment variables and connects to mongoDB.
 * It starts the server by setting up the Apollo GraphQL with shcema and resolvers.
 */

dotenv.config();

async function start() {
  const uri = process.env.MONGODB_URI!;
  const dbName = process.env.MONGO_DB_NAME || "project2";
  const REQUIRED_PORT = 3001; // the required port we had to use for this project
  const requestedPort = Number(process.env.PORT);
  const port =
    Number.isFinite(requestedPort) && requestedPort === REQUIRED_PORT
      ? requestedPort
      : REQUIRED_PORT;

  if (Number.isFinite(requestedPort) && requestedPort !== REQUIRED_PORT) {
    console.warn(
      `Ignoring PORT=${requestedPort}. The virtual machine expects the backend on port ${REQUIRED_PORT}.`
    );
  }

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
