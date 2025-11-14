import { ApolloClient, InMemoryCache, createHttpLink, from } from "@apollo/client";
import { onError } from "@apollo/client/link/error";
import { ApolloClient, InMemoryCache, createHttpLink, from } from "@apollo/client";
import { onError } from "@apollo/client/link/error";

/**
 * Configures and exports the Apollo Client used throughout the frontend.
 * Dynamically builds the GraphQL endpoint URI based on environment variables
 * and runtime context (development vs production).
 * Sets up error handling and cache policies for efficient data management.
 */

// Default values for GraphQL endpoint configuration
const DEFAULT_GRAPHQL_PATH = "/graphql";
const DEFAULT_GRAPHQL_PORT = "3001";

type LocationLike = Pick<Location, "protocol" | "hostname">;

const normalisePath = (path: string | undefined) => {
  if (!path) return DEFAULT_GRAPHQL_PATH;
  const trimmed = path.trim();
  if (!trimmed) return DEFAULT_GRAPHQL_PATH;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

const resolvePort = (env: ImportMeta["env"]) => {
  const configured = (env.VITE_GRAPHQL_PORT ?? DEFAULT_GRAPHQL_PORT).trim();
  if (env.PROD && configured && configured !== DEFAULT_GRAPHQL_PORT) {
    return DEFAULT_GRAPHQL_PORT;
  }
  return configured || DEFAULT_GRAPHQL_PORT;
};

export const computeGraphQLUri = (env: ImportMeta["env"], location?: LocationLike | null) => {
  const explicitUri = env.VITE_GRAPHQL_URI?.trim();
  const path = normalisePath(env.VITE_GRAPHQL_PATH);
  const port = resolvePort(env);
  const portSuffix = port ? `:${port}` : "";

  if (env.PROD) {
    if (location) {
      const { protocol, hostname } = location;
      return `${protocol}//${hostname}${portSuffix}${path}`;
    }
    return `${portSuffix}${path}`;
  }

  if (explicitUri) return explicitUri;

  return `http://localhost${portSuffix}${path}`;
};

const getGraphQLUri = () =>
  computeGraphQLUri(import.meta.env, typeof window !== "undefined" ? window.location : undefined);

const httpLink = createHttpLink({
  uri: getGraphQLUri(),
  credentials: "same-origin",
});

export const logLinkErrors = ({
  graphQLErrors,
  networkError,
}: {
  graphQLErrors?: readonly unknown[];
  networkError?: unknown;
}) => {
  if (graphQLErrors && graphQLErrors.length > 0) console.error("[GraphQL]", graphQLErrors);
  if (networkError) console.error("[Network]", networkError);
};

const errorLink = onError(logLinkErrors);

type SongPage<T> = { songs: T[]; totalCount: number; hasNextPage: boolean };

export const mergeSongPages = <T>(
  existing: SongPage<T> = { songs: [], totalCount: 0, hasNextPage: false },
  incoming: SongPage<T>,
): SongPage<T> => ({ ...incoming, songs: [...(existing.songs || []), ...incoming.songs] });

const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        songs: {
          keyArgs: ["filter", "sort"],
          merge(existing, incoming) {
            return mergeSongPages(existing as SongPage<unknown>, incoming as SongPage<unknown>);
          },
        },
      },
    },
  },
});

/**
 * The Apollo Client instance configured for the application.
 * Combines HTTP and error links, cache, and default options.
 * Enables devtools in development mode.
 */
export const apolloClient = new ApolloClient({
  link: from([errorLink, httpLink]),
  cache,
  defaultOptions: {
    watchQuery: { errorPolicy: "all", notifyOnNetworkStatusChange: true },
    query: { errorPolicy: "all", fetchPolicy: "cache-first" },
    mutate: { errorPolicy: "all" },
  },
  ...(import.meta.env.DEV ? { devtools: { enabled: true } } : {}),
});

export const __testables = {
  normalisePath,
  resolvePort,
  computeGraphQLUri,
  logLinkErrors,
  mergeSongPages,
};
