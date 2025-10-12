import { 
  ApolloClient, 
  InMemoryCache, 
  createHttpLink, 
  from
} from '@apollo/client';
import { onError } from '@apollo/client/link/error';
import { setContext } from '@apollo/client/link/context';

// Environment-based configuration
const getGraphQLUri = () => {
  if (import.meta.env.PROD) {
    // Production: Use school server
    return 'http://it2810-08.idi.ntnu.no:4000/graphql';
  } else {
    // Development: Try localhost first, fallback to school server
    return 'http://localhost:4000/graphql';
  }
};

// HTTP Link configuration
const httpLink = createHttpLink({
  uri: getGraphQLUri(),
  credentials: 'same-origin', // Include cookies for authentication if needed
});

// Error handling link
const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach(({ message, locations, path }) => {
      console.error(
        `GraphQL error: Message: ${message}, Location: ${locations}, Path: ${path}`
      );
    });
  }

  if (networkError) {
    console.error(`Network error: ${networkError}`);
    
    // Handle specific network errors
    if ('message' in networkError && networkError.message.includes('Failed to fetch')) {
      console.warn('Server might be down, check your connection');
    }
  }
});

// Auth link (for future authentication if needed)
const authLink = setContext((_, { headers }) => {
  // Get authentication token from local storage if it exists
  const token = localStorage.getItem('authToken');
  
  return {
    headers: {
      ...headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    }
  };
});

// Enhanced cache configuration
const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        songs: {
          // Handle pagination with cursor-based or offset-based pagination
          keyArgs: ['filter', 'sort'], // Cache separately based on filter/sort
          merge(existing = { songs: [], totalCount: 0, hasNextPage: false }, incoming) {
            return {
              ...incoming,
              songs: [...(existing.songs || []), ...incoming.songs],
            };
          },
        },
      },
    },
    Song: {
      fields: {
        liked: {
          // Make liked field reactive for optimistic updates
          merge: (_, incoming) => incoming,
        },
        plays: {
          // Handle play count updates
          merge: (_, incoming) => incoming,
        },
      },
    },
  },
});

// Create Apollo Client with enhanced configuration
export const apolloClient = new ApolloClient({
  link: from([
    errorLink,
    authLink,
    httpLink,
  ]),
  cache,
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all',
      notifyOnNetworkStatusChange: true,
    },
    query: {
      errorPolicy: 'all',
      fetchPolicy: 'cache-first',
    },
    mutate: {
      errorPolicy: 'all',
    },
  },
  // Enable developer tools in development
  ...(import.meta.env.DEV ? { connectToDevTools: true } : {}),
});

// Helper function to clear cache (useful for logout or data refresh)
export const clearApolloCache = () => {
  apolloClient.clearStore();
};

// Helper function to refetch all active queries
export const refetchAllQueries = () => {
  apolloClient.refetchQueries({
    include: 'active',
  });
};