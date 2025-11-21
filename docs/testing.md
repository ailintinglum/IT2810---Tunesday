# Testing - Project 2

This document outlines our testing strategy for the Tunesday application. We use **Vitest** for both frontend and backend testing, and **Playwright** for end-to-end tests.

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

Examples: [SongCard](../frontend/tests/components/SongCard.test.tsx), [SearchField](../frontend/tests/components/SearchField.test.tsx), [SideBar](../frontend/tests/components/SideBar.test.tsx), [PlaylistCreateSection](../frontend/tests/components/PlaylistCreateSection.test.tsx), [ListeningChart](../frontend/tests/components/ListeningChart.test.tsx).

#### Custom contexts

Global state management contexts are tested for:

- **Provider functionality** - Context wraps children correctly
- **State updates** - State changes propagate to consumers
- **Default values** - Initial state is correct
- **Consumer hooks** - useContext hooks work properly
- **Snapshot tests** - Provider structure

Examples: [SidebarContext](../frontend/tests/contexts/SidebarContext.test.tsx)

#### Custom Hooks

Business logic and data fetching hooks are tested for:

- **Data transformation** - Grouping, filtering, sorting logic
- **State management** - Loading, error, and success states
- **Apollo Client integration** - Query execution and cache updates
- **Edge cases** - Empty data, null values, error handling
- **Snapshot tests** - Hook return value structure

Examples: [useSongs](../frontend/tests/hooks/useSongs.test.tsx), [useSearchFilters](../frontend/tests/hooks/useSearchFilters.test.tsx).

#### Custom pages

All route components are tested for:

- **Route rendering** - Page loads correctly
- **Data fetching** - Apollo queries execute properly
- **User interactions** - Page-specific functionality works
- **Navigation** - Links and redirects function
- **Snapshot tests** - Page structure consistency

Examples: [SearchResultsPage](../frontend/tests/pages/SearchResultsPage.test.tsx), [FavouritesPage](../frontend/tests/pages/FavouritesPage.test.tsx).

#### Frontend end-to-end UI flows

Browser-level tests live under [frontend/e2e](../frontend/e2e/) and are written with Playwright. We intercept the [GraphQL](../frontend/e2e/utils/graphqlMock.ts) endpoint per test so each scenario runs deterministically without depending on the real backend.

- **[homePage.spec.ts](../frontend/e2e/homePage.spec.ts)** - Tests the homepage functionality
- **[favouritesPage.spec.ts](../frontend/e2e/favouritesPage.spec.ts)** - Tests the favourites page
- **[statsPage.spec.ts](../frontend/e2e/statsPage.spec.ts)** - Tests the statistics page
- **[playlistPage.spec.ts](../frontend/e2e/playlistPage.spec.ts)** - Tests playlist page functionality
- **[playlistFlow.spec.ts](../frontend/e2e/playlistFlow.spec.ts)** - Tests playlist management
- **[searchFlow.spec.ts](../frontend/e2e/searchFlow.spec.ts)** - Tests search functionality
- **[selectedSongWindow.spec.ts](../frontend/e2e/selectedSongWindow.spec.ts)** - Tests the song detail modal

#### Custom type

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
- **5 custom hooks** - Data fetching and state management
- **5 pages** - All application routes
- **1 context** - SidebarContext
- **2 Apollo modules** - Client and queries/mutations
- **7 Playwright E2E test files** - Comprehensive browser-level testing covering all major user flows:
  - HomePage (genre sections, navigation)
  - FavouritesPage (display, toggle, navigation)
  - StatsPage (statistics display, navigation)
  - PlaylistPage (random/custom playlists, playback controls, shuffle, navigation)
  - PlaylistFlow (create, delete, navigation)
  - SearchFlow (search, pagination, filters)
  - SelectedSongWindow (modal interactions, favourites, playlists)
- **Type validation** - Domain type tests

#### Frontend Test Coverage Report

![Frontend Test Coverage](images/frontend_coverage.png)

---

## Frontend E2E Testing (Playwright)

We use Playwright for browser-level end-to-end (E2E) tests in addition to Vitest unit/integration tests.

### Setup & Running E2E

1. Ensure you are in the `frontend` folder

  ```bash
  cd frontend
  ````

2. Install Playwright

   ```bash
   npx playwright install
   ```

3. Start the Vite dev server in a separate terminal window using the [Quick start](../README.md#how-to-run-the-project) guide.

4. Run the tests:

   ```bash
   npm run e2e
   ```

- E2E tests are located in `frontend/e2e/` and use `playwright.config.ts`.
- The `e2e` npm script runs only Playwright tests. Unit/integration tests are run with `npm test`.
- You can combine both with a script like `"test:all": "vitest && npx playwright test"` if desired.

### What the E2E Tests Do

**HomePage (`homePage.spec.ts`):**

- Displays genre sections (Pop, Rock, EDM, etc.)
- Navigates to favourites and stats pages
- Opens search field and navigates to search results
- Handles empty genre sections

**FavouritesPage (`favouritesPage.spec.ts`):**

- Displays favourite songs and toggles favourite status
- Navigates back to home page
- Handles empty favourites list

**StatsPage (`statsPage.spec.ts`):**

- Displays monthly statistics (top song, top artists, timeline)
- Navigates back to home page
- Handles empty statistics

**PlaylistPage (`playlistPage.spec.ts`):**

- Displays random playlist with playback controls
- Displays custom playlist and removes songs
- Toggles shuffle mode
- Navigates between songs with skip buttons
- Navigates back to home page
- Handles empty playlist
- Handles non-existent custom playlist

**PlaylistFlow (`playlistFlow.spec.ts`):**

- Creates and deletes playlists
- Navigates to playlist page from "My Playlists"
- Handles empty playlist list
- Handles playlist creation cancellation
- Handles delete confirmation rejection

**SearchFlow (`searchFlow.spec.ts`):**

- Goes directly to `/search?q=lofi`, verifies initial results
- Clicks "LOAD MORE" to trigger pagination
- Opens/toggles filter sections (including "Clear")
- Searches with query parameter
- Handles empty search results
- Handles multiple filter selections

**SelectedSongWindow (`selectedSongWindow.spec.ts`):**

- Opens the homepage, clicks on the first song tile
- Tests favourite/playlist flow in the modal
- Ensures the Play button handles both successful and failed scenarios
- Opens and closes song window
- Handles song without audio URL

---

## Backend Testing

We use **MongoDB Memory Server** to create an in-memory database for isolated, fast tests. All backend tests use **Vitest** and test the actual GraphQL API with real MongoDB operations.

### Testing Strategy

- **Isolated database** - Each test suite uses a fresh in-memory MongoDB instance
- **Seeded data** - Tests start with a known, deterministic dataset
- **Clean state** - Database is reset between test suites
- **Real MongoDB operations** - No mocks, actual database queries and operations
- **Full GraphQL stack** - Tests use real Apollo Server with production schema and resolvers

### Test Statistics

- **Total Backend Tests**: 111 tests
  - `resolvers.test.ts`: 57 tests
  - `api.test.ts`: 33 tests
  - `schema.test.ts`: 14 tests
  - `search.test.ts`: 7 tests
- **Test Categories**:
  - Happy path: ~50 tests
  - Error path: ~20 tests
  - Edge cases: ~30 tests
  - Snapshot tests: ~11 tests

#### Backend Test Coverage Report

![Backend Test Coverage](images/backend_coverage.png)

### Test Files

#### [api.test.ts](../backend/tests/api.test.ts) - Full GraphQL End-to-End Tests

This file boots a real Apollo Server with the production schema/resolvers, connects it to MongoMemoryServer, seeds deterministic songs/playlists, and drives every GraphQL query/mutation the frontend relies on.

**Test Coverage:**

- **Snapshot Tests** (6 tests)
  - GraphQL schema structure
  - Songs query response shape
  - Playlist response shape
  - Favourite toggle response shape
  - Search results response shape
  - Monthly stats response shape

- **Query.songs** (1 test)
  - Filtered song pages with accurate facets and sort modes
  - Tests filtering, facets, and various sort modes together

- **Query.songFacets** (16 tests)
  - **Happy Path** (7 tests)
    - Returns top 5 artists by default
    - Returns top 5 genres by default
    - Filters artists by search query
    - Filters artists by artistNameSearch
    - Returns all artists sorted alphabetically when limit > 20
    - Filters artists by selected genres
    - Filters genres by selected artists
  - **Error Path** (3 tests)
    - Returns empty arrays when database is empty
    - Returns empty arrays when no artists match search
    - Returns empty arrays when artistNameSearch matches nothing
  - **Edge Cases** (6 tests)
    - Handles empty search string
    - Handles whitespace-only search string
    - Performs case-insensitive artistNameSearch
    - Handles limit of 0
    - Handles multiple selected genres
    - Combines search and genre filters

- **Query.songs Edge Cases** (4 tests)
  - Handles negative offset gracefully
  - Handles zero first parameter (returns all when first=0)
  - Handles empty filter arrays
  - Handles very large offset

- **Playlist Lifecycle** (1 test)
  - Create, add songs, query, and delete playlists end-to-end

- **Favourites** (1 test)
  - Toggle favourites and query them across multiple operations

- **Error Handling** (1 test)
  - Rejects operations on missing resources with clear errors

- **Search** (1 test)
  - Searches songs and ignores blank queries

- **Analytics** (1 test)
  - Aggregates playback analytics across queries

- **SelectedSongWindow Flows** (2 tests)
  - Toggles favourites and adds songs to playlists end-to-end
  - Surfaces meaningful GraphQL errors for invalid song or playlist IDs

#### [resolvers.test.ts](../backend/tests/resolvers.test.ts) - Resolver Logic Tests

Tests individual resolver functions in isolation with mocked database collections.

**Test Coverage:**

- **Snapshot Tests** (4 tests)
  - Resolver structure
  - Songs query response structure
  - Empty filters response structure
  - Monthly stats with no data structure

- **Query.songs** (3 tests)
  - Returns empty array when offset exceeds total
  - Applies search and genre filtering together
  - Returns aggregated artist and genre facets for a search term

- **Query.songFacets** (37 tests)
  - **Happy Path** (15 tests)
    - Returns top 5 artists/genres by default
    - Filters by search query (artists and genres)
    - Filters artists by artistNameSearch parameter
    - Returns all artists/genres sorted alphabetically when limit > 20 (view all)
    - Filters artists by selected genres
    - Filters genres by selected artists
    - Filters by year
    - Combines search and genre filters
  - **Error Path** (7 tests)
    - Returns empty arrays when database is empty
    - Returns empty arrays when no artists/genres match search
    - Returns empty arrays when artistNameSearch matches nothing
    - Returns empty arrays when selected genres filter out all artists
    - Returns empty arrays when selected artists filter out all genres
    - Returns empty arrays for invalid type
  - **Edge Cases** (15 tests)
    - Handles empty search string
    - Handles whitespace-only search string
    - Handles whitespace-only artistNameSearch
    - Performs case-insensitive artist search
    - Handles limit of 0
    - Handles undefined limit (defaults to 5)
    - Handles null limit (defaults to 5)
    - Handles special characters in artist names
    - Handles multiple selected genres
    - Handles multiple selected artists
    - Limits results to specified limit when limit <= 20
    - Filters out null and empty artist names
    - Filters out null and empty genre names
    - Handles combination of search, year, and genre filters

- **Query.songs facets** (1 test)
  - Filters genre facets by selected artists

- **Query.playlistByName** (1 test)
  - Returns null when playlist is not found

- **Playlist.songs** (1 test)
  - Skips invalid song IDs while preserving valid ordering

- **Mutation.toggleFavourite** (2 tests)
  - Throws when toggling a non-existing song
  - Throws when post-update lookup fails (edge case)

- **Mutation.addSongToPlaylist** (1 test)
  - Throws when playlist does not exist

- **Mutation.logPlay** (2 tests)
  - Fails if song cannot be located
  - Records stats documents for valid songs

- **Mutation.createPlaylist validation** (2 tests)
  - Rejects empty playlist names
  - Rejects duplicate playlist names

- **Mutation.removeSongFromPlaylist** (2 tests)
  - Removes a song from an existing playlist
  - Throws when playlist does not exist

- **Mutation.deletePlaylist** (3 tests)
  - Deletes an existing playlist and returns it
  - Throws when playlist cannot be found
  - Throws when deletion fails unexpectedly

- **Query.monthlyStats** (3 tests)
  - Returns empty aggregates when there is no listening data
  - Aggregates top song and artists when stats exist
  - Falls back to regex cover lookup when exact artist cover is missing

#### [schema.test.ts](../backend/tests/schema.test.ts) - Schema Validation Tests

Tests the GraphQL schema structure and validates that all required types, inputs, and enums are defined correctly.

**Test Coverage:**

- **Snapshot Tests** (6 tests)
  - Complete schema definition
  - Type definitions structure
  - Input definitions structure
  - Enum definitions structure
  - Query fields structure
  - Mutation fields structure

- **Schema Validation** (8 tests)
  - Defines all required types (Song, Playlist, SongsConnection, etc.)
  - Defines all required input types (FilterInput, SortInput, CreatePlaylistInput)
  - Defines all required enums (SortField, SortOrder, SongSortMode)
  - Includes songFacets query with all required parameters
  - Defines Song type with all required fields
  - Defines FilterInput with all filter options
  - Defines SongsConnection with filters field
  - Defines SongFilterOptions with artists and genres

#### [search.test.ts](../backend/tests/search.test.ts) - Search Utility Tests

Tests utility functions used for building MongoDB aggregation pipelines and search functionality.

**Test Coverage:**

- **normalizeValues** (2 tests)
  - Normalizes single and multiple values with trimming and de-duping
  - Returns undefined when no meaningful values are provided

- **buildRelevancePipeline** (2 tests)
  - Adds skip and limit stages when pagination arguments are provided
  - Omits pagination stages when none are provided

- **buildSongSort** (3 tests)
  - Maps explicit sort fields when using DEFAULT sort mode
  - Returns empty sort when sort is not provided
  - Ignores invalid sort fields

### Backend Test Coverage Summary

#### Queries

- **Songs Query** (`Query.songs`)
  - Pagination (offset, limit, edge cases including negative offset, zero first, large offset)
  - Filtering (search, genres, artists, year, empty filter arrays)
  - Sorting (BEST_MATCH, TITLE_ASC, custom sort)
  - Aggregation (facets, statistics)
  - Facet filtering (genre facets filtered by selected artists)

- **Song Facets Query** (`Query.songFacets`)
  - Top 5 artists/genres by default
  - Search filtering (artists and genres)
  - Artist name search (`artistNameSearch` parameter)
  - View all mode (limit > 20 returns all sorted alphabetically)
  - Filtering by selected genres/artists
  - Year filtering
  - Combined filters (search + genres, search + year + genres)
  - Empty database handling
  - Invalid type handling
  - Edge cases (empty/whitespace search, case-insensitive search, special characters, null/empty values, limit edge cases)

- **Other Queries**
  - `playlistByName` - Returns null when playlist not found
  - `favouriteSongs` - Toggle and query favourites
  - `searchSongs` - Search with blank query handling
  - `monthlyStats` - Playback aggregation, empty data handling, cover lookup fallback

#### Mutations

- **toggleFavourite**
  - Error handling (non-existing song, post-update lookup failure)

- **addSongToPlaylist**
  - Error handling (playlist does not exist)

- **createPlaylist**
  - Validation (empty names, duplicate names)

- **removeSongFromPlaylist**
  - Removes song from playlist
  - Error handling (playlist does not exist)

- **deletePlaylist**
  - Deletes playlist and returns it
  - Error handling (playlist not found, deletion failure)

- **logPlay**
  - Error handling (song cannot be located)
  - Data persistence (records stats documents)

### Running Backend Tests

```bash
cd backend
npm test
```

To update snapshots after intentional schema changes:

```bash
npm test -- -u
```

### Test Organization

All backend tests follow a consistent structure:

- **Happy paths** - Normal operation flows with valid data
- **Error paths** - Error scenarios (missing resources, invalid IDs, etc.)
- **Edge cases** - Boundary conditions, special characters, null/undefined handling
- **Snapshot tests** - Detect unintended structural changes in responses and schema
