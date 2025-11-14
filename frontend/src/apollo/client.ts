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

/**
 * Normalizes the given path to ensure it starts with a "/".
 * If the path is undefined or empty, returns the default GraphQL path.
 * @param path The input path string to normalize.
 * @returns A normalized path string starting with "/".
 */
const normalisePath = (path: string | undefined) => {
  if (!path) return DEFAULT_GRAPHQL_PATH;
  const trimmed = path.trim();
  if (!trimmed) return DEFAULT_GRAPHQL_PATH;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

/**
 * Determines the appropriate port for the GraphQL endpoint.
 * In production, it always returns the default port to avoid misconfiguration.
 * In development, it uses the configured port or defaults if not set.
 * @returns The port number as a string or the default graphql port.
 */
const resolvePort = () => {
  const configured = (import.meta.env.VITE_GRAPHQL_PORT ?? DEFAULT_GRAPHQL_PORT).trim();
  if (import.meta.env.PROD && configured && configured !== DEFAULT_GRAPHQL_PORT) {
    return DEFAULT_GRAPHQL_PORT;
  }
  return configured || DEFAULT_GRAPHQL_PORT;
};

/**
 * gets the full GraphQL URI based on environment and runtime context.
 * @returns The full GraphQL URI as a string.
 */
const getGraphQLUri = () => {
  const explicitUri = import.meta.env.VITE_GRAPHQL_URI?.trim();
  const path = normalisePath(import.meta.env.VITE_GRAPHQL_PATH);
  const port = resolvePort();
  const portSuffix = port ? `:${port}` : "";

  if (import.meta.env.PROD) {
    if (typeof window !== "undefined") {
      const { protocol, hostname } = window.location;
      return `${protocol}//${hostname}${portSuffix}${path}`;
    }
    return `${portSuffix}${path}`;
  }

  if (explicitUri) return explicitUri;

  return `http://localhost${portSuffix}${path}`;
};

/**
 * HTTP link for Apollo Client, pointing to the resolved GraphQL URI.
 */
const httpLink = createHttpLink({
  uri: getGraphQLUri(),
  credentials: "same-origin",
});

/**
 * Error handling link for Apollo Client.
 * Logs GraphQL and network errors to the console for debugging.
 */
const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) console.error("[GraphQL]", graphQLErrors);
  if (networkError) console.error("[Network]", networkError);
});

/**
 * In-memory cache configuration for Apollo Client.
 * Implements type policies for merging paginated song lists.
 */
const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        songs: {
          keyArgs: ["filter", "sort"],
          merge(existing = { songs: [], totalCount: 0, hasNextPage: false }, incoming) {
            return { ...incoming, songs: [...(existing.songs || []), ...incoming.songs] };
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
  ...(import.meta.env.DEV ? { connectToDevTools: true } : {}),
});
