import {
  ApolloClient, InMemoryCache, createHttpLink, from
} from '@apollo/client';
import { onError } from '@apollo/client/link/error';
import { userLink } from './userLink';

const DEFAULT_GRAPHQL_PATH = '/graphql';
const DEFAULT_GRAPHQL_PORT = '3001';

const normalisePath = (path: string | undefined) => {
  if (!path) return DEFAULT_GRAPHQL_PATH;
  const trimmed = path.trim();
  if (!trimmed) return DEFAULT_GRAPHQL_PATH;
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
};

const resolvePort = () => {
  const configured = (import.meta.env.VITE_GRAPHQL_PORT ?? DEFAULT_GRAPHQL_PORT).trim();
  if (import.meta.env.PROD && configured && configured !== DEFAULT_GRAPHQL_PORT) {
    return DEFAULT_GRAPHQL_PORT;
  }
  return configured || DEFAULT_GRAPHQL_PORT;
};

const getGraphQLUri = () => {
  const explicitUri = import.meta.env.VITE_GRAPHQL_URI?.trim();
  const path = normalisePath(import.meta.env.VITE_GRAPHQL_PATH);
  const port = resolvePort();
  const portSuffix = port ? `:${port}` : '';

  if (import.meta.env.PROD) {
    if (typeof window !== 'undefined') {
      const { protocol, hostname } = window.location;
      return `${protocol}//${hostname}${portSuffix}${path}`;
    }
    return `${portSuffix}${path}`;
  }

  if (explicitUri) return explicitUri;

  return `http://localhost${portSuffix}${path}`;
};

const httpLink = createHttpLink({
  uri: getGraphQLUri(),
  credentials: 'same-origin',
});

const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) console.error('[GraphQL]', graphQLErrors);
  if (networkError)   console.error('[Network]', networkError);
});

const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        songs: {
          keyArgs: ['filter', 'sort'],
          merge(existing = { songs: [], totalCount: 0, hasNextPage: false }, incoming) {
            return { ...incoming, songs: [...(existing.songs || []), ...incoming.songs] };
          },
        },
      },
    },
  },
});

export const apolloClient = new ApolloClient({
  link: from([errorLink, userLink, httpLink]),
  cache,
  defaultOptions: {
    watchQuery: { errorPolicy: 'all', notifyOnNetworkStatusChange: true },
    query:      { errorPolicy: 'all', fetchPolicy: 'cache-first' },
    mutate:     { errorPolicy: 'all' },
  },
  // Prefer the recommended devtools option to avoid deprecation warnings.
  ...(import.meta.env.DEV ? { devtools: { enabled: true } } : {}),
});
