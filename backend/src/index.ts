// Bootstrap the Apollo GraphQL server with MongoDB persistence and environment config.
import dotenv from "dotenv";
import { MongoClient } from "mongodb";
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { typeDefs } from "./schema";
import { resolvers, type Context, type Song } from "./resolvers";

// Load environment variables from .env so local development and deployment share config.
dotenv.config();

async function start() {
  const uri = process.env.MONGODB_URI!;
  const dbName = process.env.DB_NAME || "project2";
  const REQUIRED_PORT = 3001;
  const requestedPort = Number(process.env.PORT);
  const port =
    Number.isFinite(requestedPort) && requestedPort === REQUIRED_PORT
      ? requestedPort
      : REQUIRED_PORT;

  // Warn early if an unexpected port is supplied so debugging is easier.
  if (Number.isFinite(requestedPort) && requestedPort !== REQUIRED_PORT) {
    console.warn(
      `Ignoring PORT=${requestedPort}. The virtual machine expects the backend on port ${REQUIRED_PORT}.`
    );
  }

  // Connect a single MongoDB client.
  const client = new MongoClient(uri);
  await client.connect();

  // Prepare handles to the database and typed collection used by resolvers.
  const db = client.db(dbName);
  const songsCollection = db.collection<Song>("songs");

  // Configure the Apollo server with schema, resolvers, and per-request context.
  const server = new ApolloServer<Context>({ typeDefs, resolvers });

  const { url } = await startStandaloneServer(server, {
    listen: { port },
    // Inject database utilities so each resolver can access Mongo within the request scope.
    // Also extract the optional device-local user id from the `x-user-id` header and make
    // it available on the GraphQL context as `userId`.
    context: async ({ req }): Promise<Context> => {
      // Headers may be lowercase; Node stores headers normalized to lowercase keys.
      const header = (req.headers && (req.headers["x-user-id"] || req.headers["X-User-Id"])) as
        | string
        | string[]
        | undefined;
      const userId = Array.isArray(header) ? header[0] : header;
      return { db, songsCollection, userId };
    },
  });

  console.log(`Server ready at: ${url}`);
}

// Kick off startup and surface any fatal errors so CI logs stay actionable.
start().catch((err) => {
  console.error("Failed to start Apollo Server:", err);
});
