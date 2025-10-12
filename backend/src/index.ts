import { MongoClient, MongoClientOptions } from "mongodb";
import dotenv from "dotenv";
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs } from './schema';
import { resolvers, Context, Song } from './resolvers';

dotenv.config();

// MongoDB connection configuration for scalability
const mongoOptions: MongoClientOptions = {
  maxPoolSize: 50, // Maximum number of connections in the pool
  wtimeoutMS: 2500, // Write timeout
  serverSelectionTimeoutMS: 5000, // How long to try to connect
  socketTimeoutMS: 45000, // How long a send or receive on a socket can take
  family: 4 // Use IPv4, skip trying IPv6
};

const uri = process.env.MONGODB_URI!;
const dbName = process.env.DB_NAME || "project2";
const client = new MongoClient(uri, mongoOptions);

// Custom error formatting for better debugging
const customFormatError = (formattedError: any, error: any) => {
  // Log the error for debugging
  console.error('GraphQL Error:', error);
  
  // Don't leak sensitive information in production
  if (process.env.NODE_ENV === 'production') {
    delete formattedError.locations;
    delete formattedError.path;
  }
  
  return formattedError;
};

async function connectToDatabase() {
  try {
    await client.connect();
    // Test the connection
    await client.db(dbName).admin().ping();
    console.log("✅ Successfully connected to MongoDB");
    return client.db(dbName);
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB:", error);
    process.exit(1);
  }
}

async function start() {
  const db = await connectToDatabase();
  const songsCollection = db.collection<Song>("songs");

  // Create indexes for better performance
  await songsCollection.createIndexes([
    { key: { title: 1 } },
    { key: { artist: 1 } },
    { key: { genre: 1 } },
    { key: { year: 1 } },
    { key: { title: "text", artist: "text", album: "text" } } // Text search index
  ]);
  console.log("✅ Database indexes created");

  // Create Apollo Server with enhanced configuration
  const server = new ApolloServer<Context>({
    typeDefs,
    resolvers,
    formatError: customFormatError,
    // Enable introspection and playground in development
    introspection: process.env.NODE_ENV !== 'production',
    // Additional security and performance options
    csrfPrevention: true,
    cache: 'bounded',
    plugins: [
      // Add logging plugin for development
      {
        async requestDidStart() {
          return {
            async didResolveOperation(requestContext: any) {
              console.log(`📝 GraphQL Operation: ${requestContext.request.operationName || 'Anonymous'}`);
            },
            async didEncounterErrors(requestContext: any) {
              console.error('❌ GraphQL Errors:', requestContext.errors);
            }
          };
        }
      }
    ]
  });

  // Start the server with enhanced configuration
  const { url } = await startStandaloneServer(server, {
    listen: { 
      port: Number(process.env.PORT) || 4000,
      host: process.env.HOST || 'localhost'
    },
    context: async (): Promise<Context> => ({
      songsCollection,
      db, // Provide full database access for future scalability
    }),
  });

  console.log(`🚀 Apollo Server ready at: ${url}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔍 GraphQL Playground available in development mode`);
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await client.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await client.close();
  process.exit(0);
});

start().catch(err => {
  console.error("❌ Failed to start Apollo Server:", err);
  process.exit(1);
});

