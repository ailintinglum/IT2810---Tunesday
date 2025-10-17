import {
  ApolloClient, InMemoryCache, createHttpLink, from
} from '@apollo/client';
import { onError } from '@apollo/client/link/error';

const getGraphQLUri = () => {
  if (import.meta.env.PROD) {
    // Served at http://it2810-08.idi.ntnu.no/project2
    return './graphql';
    // (Alternatively: '/project2/graphql')
  } else {
    // Dev in Vite on your laptop
    // If your dev server proxies /graphql -> VM:4000, you can use '/graphql'
    // Otherwise, talk to your local backend:
    return 'http://localhost:4000/graphql';
  }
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
  link: from([errorLink, httpLink]),
  cache,
  defaultOptions: {
    watchQuery: { errorPolicy: 'all', notifyOnNetworkStatusChange: true },
    query:      { errorPolicy: 'all', fetchPolicy: 'cache-first' },
    mutate:     { errorPolicy: 'all' },
  },
  ...(import.meta.env.DEV ? { connectToDevTools: true } : {}),
});
