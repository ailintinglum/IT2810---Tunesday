# Testing - Project 2

This document outlines our testing strategy for the Tunesday application. We use **Vitest** for both frontend and backend testing.

## Test Framework Setup

### Why Vitest?

- **Native ESM support** - Works seamlessly with Vite
- **Fast execution** - Leverages Vite's transformation pipeline
- **Jest-compatible API** - Familiar syntax
- **Built-in TypeScript support** - No additional configuration
- **Snapshot testing** - Built-in support

### Configuration

**Frontend** (`frontend/vitest.config.ts`):

- `environment: "jsdom"` - Simulates browser environment
- `globals: true` - Enables global test APIs
- `setupFiles: ["./tests/setup.ts"]` - Configures testing library extensions

**Backend** (`backend/vitest.config.ts`):

- `environment: "node"` - Node.js environment for server-side testing
- `dir: "tests"` - Specifies test directory

---

## Frontend Testing

Our frontend testing uses **@testing-library/react** and **Vitest** to comprehensively test all parts of the application: components, hooks, pages, contexts, types, and Apollo Client integration. All tests use mock data and include snapshot tests.

### What we test

#### Apollo Client

- Client configuration
- GraphQL queries/mutations structure
- Fragment usage
- `useMonthlyStats` hook

#### Components

All UI components are tested for:

- **Props rendering** - Correct display based on input props
- **User interactions** - Click handlers, input changes, form submissions
- **Conditional rendering** - Different states (loading, error, empty, Populated)
- **Accessibility** - Proper ARIA roles and labels
- **Snapshot tests** - Detect unintended structural changes

Examples: `SongCard`, `SearchField`, `SideBar`, `PlaylistCreateSection`, `ListeningChart`

#### Custom contexts

Global state management contexts are tested for:

- **Provider functionality** - Context wraps children correctly
- **State updates** - State changes propagate to consumers
- **Default values** - Initial state is correct
- **Consumer hooks** - useContext hooks work properly
- **Snapshot tests** - Provider structure

Examples: `SidebarContext`

#### Custom Hooks

Business logic and data fetching hooks are tested for:

- **Data transformation** - Grouping, filtering, sorting logic
- **State management** - Loading, error, and success states
- **Apollo Client integration** - Query execution and cache updates
- **Edge cases** - Empty data, null values, error handling
- **Snapshot tests** - Hook return value structure

Examples: `useSongs`, `useSearchFilters`, `useGroupedSongs`, `useAudioPlayer`

#### Custom pages

All route components are tested for:

- **Route rendering** - Page loads correctly
- **Data fetching** - Apollo queries execute properly
- **User interactions** - Page-specific functionality works
- **Navigation** - Links and redirects function
- **Snapshot tests** - Page structure consistency

Examples: `SearchResultsPage`, `FavouritesPage`, `PlaylistPage`, `StatsPage`, `MyPlaylists`

#### Custom types

Domain types and type guards are tested for:

- **Type validation** - Objects match TypeScript interfaces
- **Type guards** - Runtime type checking functions work
- **Required fields** - All mandatory properties are present
- **Optional fields** - Optional properties handled correctly
- **Snapshot tests** - Type structure consistency

Examples: `Song`, `Playlist`, `SongFilters`, `Stats`

### Snapshot Testing

All components, hooks, pages, contexts, and GraphQL queries have snapshot tests to detect unintended changes. Run `npm test -- -u` to update snapshots after intentional changes.

### Mocking Strategy

We mock Apollo Client to isolate tests:

```typescript
vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: (...args) => mockUseQuery(...args),
  };
});
```

### Test Coverage

- **16 components** - All major UI components
- **4 custom hooks** - Data fetching and state management
- **5 pages** - All application routes
- **1 context** - SidebarContext
- **2 Apollo modules** - Client and queries/mutations
- **Type validation** - Domain type tests

---

## Backend Testing

We use **MongoDB Memory Server** to create an in-memory database for isolated, fast tests.

### Testing Strategy

- **Isolated database** - Each test suite uses a fresh in-memory MongoDB
- **Seeded data** - Tests start with known dataset
- **Clean state** - Database reset between tests
- **Real MongoDB operations** - No mocks, actual queries

### Backend Test Coverage

#### Queries

- Pagination (offset, limit)
- Filtering (search, genres, artists)
- Aggregation (facets, statistics)

#### Mutations

- Error handling (invalid IDs, missing data)
- Data persistence (database updates)
- Return values

### GraphQL Schema

- Schema structure snapshots
- Type definitions
- Query and mutation fields

### Coverage Summary

- **All GraphQL queries** - Songs, playlists, statistics
- **All mutations** - Create, update, delete operations
- **Edge cases** - Missing data, invalid IDs, empty results
- **Schema validation** - Structure snapshots
