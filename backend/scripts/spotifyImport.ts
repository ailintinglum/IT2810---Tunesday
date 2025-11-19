import "dotenv/config";
import { MongoClient, ObjectId } from "mongodb";

type CliOptions = {
  query: string;
  genre: string;
  limit: number;
  market: string;
};

type SpotifyTrack = {
  id: string;
  name: string;
  duration_ms: number;
  preview_url: string | null;
  artists: Array<{ name: string }>;
  album: {
    name: string;
    release_date?: string;
    images?: Array<{ url: string }>;
  };
};

const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";
const SPOTIFY_SEARCH_URL = "https://api.spotify.com/v1/search";

function parseArgs(): CliOptions {
  const argv = process.argv.slice(2);
  const get = (flag: string, fallback?: string) => {
    const index = argv.findIndex((arg) => arg === flag || arg.startsWith(`${flag}=`));
    if (index === -1) return fallback;
    const value = argv[index].includes("=")
      ? argv[index].split("=")[1]
      : argv[index + 1];
    return value ?? fallback;
  };

  const query = get("--query", "music")!;
  const genre = get("--genre", query)!;
  const limit = Number(get("--limit", "50"));
  const market = get("--market", "NO")!;

  if (Number.isNaN(limit) || limit <= 0) {
    throw new Error("Limit must be a positive number");
  }

  return { query, genre, limit: Math.min(limit, 500), market };
}

async function fetchSpotifyToken(clientId: string, clientSecret: string) {
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const resp = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`Spotify token request failed (${resp.status}): ${body}`);
  }

  const data = (await resp.json()) as { access_token: string };
  return data.access_token;
}

async function fetchTracks(
  token: string,
  query: string,
  limit: number,
  market: string,
): Promise<SpotifyTrack[]> {
  const pageSize = 50;
  const results: SpotifyTrack[] = [];
  let offset = 0;

  while (results.length < limit) {
    const remaining = limit - results.length;
    const url = new URL(SPOTIFY_SEARCH_URL);
    url.searchParams.set("q", query);
    url.searchParams.set("type", "track");
    url.searchParams.set("market", market);
    url.searchParams.set("limit", Math.min(pageSize, remaining).toString());
    url.searchParams.set("offset", offset.toString());

    const resp = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!resp.ok) {
      const body = await resp.text();
      throw new Error(`Spotify search failed (${resp.status}): ${body}`);
    }

    const data = (await resp.json()) as {
      tracks?: { items?: SpotifyTrack[]; next?: string | null };
    };
    const items = data.tracks?.items ?? [];
    if (items.length === 0) break;

    results.push(...items);
    if (!data.tracks?.next) break;
    offset += items.length;
  }
  console.log(`Fetched ${results.length} tracks from Spotify`);

  return results.slice(0, limit);
}

function formatDuration(durationMs: number) {
  const totalSeconds = Math.round(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

async function main() {
  const options = parseArgs();
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET must be set");
  }

  const mongoUri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
  const dbName = process.env.MONGO_DB_NAME ?? "tunesday";
  console.log(`Using MongoDB database "${dbName}"`);

  console.log(
    `Fetching up to ${options.limit} tracks for query "${options.query}" (market ${options.market})`,
  );

  const token = await fetchSpotifyToken(clientId, clientSecret);
  const tracks = await fetchTracks(token, options.query, options.limit, options.market);
  if (tracks.length === 0) {
    console.warn("No tracks returned from Spotify");
    return;
  }

  const client = new MongoClient(mongoUri);
  await client.connect();
  const db = client.db(dbName);
  const songs = db.collection("songs");

  const operations = tracks.map((track) => {
    const artist = track.artists?.[0]?.name ?? "Unknown Artist";
    const albumName = track.album?.name ?? "Unknown Album";
    const release = track.album?.release_date;
    const coverUrl = track.album?.images?.[0]?.url ?? "";

    return {
      updateOne: {
        filter: { spotifyId: track.id },
        update: {
          $set: {
            title: track.name,
            artist,
            album: albumName,
            genre: options.genre,
            cover: coverUrl,
            duration: formatDuration(track.duration_ms),
            year: release ? Number(release.slice(0, 4)) || undefined : undefined,
            audioUrl: track.preview_url ?? undefined,
            favourite: false,
            spotifyId: track.id,
          },
          $setOnInsert: { _id: new ObjectId() },
        },
        upsert: true,
      },
    };
  });

  const result = await songs.bulkWrite(operations, { ordered: false });
  // Fetch and print the total number of songs in the collection
  const totalSongs = await songs.countDocuments();
  console.log(
    `Upserted ${result.upsertedCount} new songs, updated ${result.modifiedCount} existing songs.`,
  );
  console.log(`Total songs in collection: ${totalSongs}`);
  await client.close();
}

main().catch((error) => {
  console.error("Spotify import failed:", error);
  process.exitCode = 1;
});
