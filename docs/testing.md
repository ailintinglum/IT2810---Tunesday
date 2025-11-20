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

Browser-level tests live under `frontend/e2e/` and are written with Playwright. We intercept the GraphQL `/graphql` endpoint per test so each scenario runs deterministically without depending on the real backend.

- `selectedSongWindow.spec.ts` drives the modal end-to-end: select a song tile, toggle favourites (verifying optimistic UI), add to playlist, and ensure the playlist mutation succeeds.
- `searchFlow.spec.ts` hits `/search?q=lofi`, verifies the initial query response, triggers the “Load more” pagination path, and toggles artist filters (including clearing selections).
- `playlistFlow.spec.ts` opens `/playlist`, creates a playlist via the inline form, and deletes an existing playlist (covering the browser `confirm` prompt + GraphQL mutations).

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
- **4 custom hooks** - Data fetching and state management
- **5 pages** - All application routes
- **1 context** - SidebarContext
- **2 Apollo modules** - Client and queries/mutations
- **3 Playwright E2E flows** - SelectedSongWindow modal, Search pagination/filtering, and playlist CRUD (all with mocked GraphQL responses)
- **Type validation** - Domain type tests

---

## Frontend E2E Testing (Playwright)

We use Playwright for browser-level end-to-end (E2E) tests in addition to Vitest unit/integration tests.

### Setup & Running E2E

1. Install Playwright:

  ```bash
  npm install --save-dev playwright @playwright/test
  ```

2. Start Vite-devserveren i et eget terminalvindu:

   ```bash
   cd frontend
   npm run dev -- --host 127.0.0.1 --port 5173
   ```

   *(Hvis du heller vil at Playwright skal starte serveren automatisk, sett `PLAYWRIGHT_START_SERVER=1` før `npm run e2e`. Merk at enkelte miljøer—som skolens server—kan blokkere binding til lokale porter, så manuelt oppstart anbefales der.)*

3. (Valgfritt) Tilpass base-URL/bane hvis du kjører på annen port eller har endret Vite `base`:

   ```bash
   export PLAYWRIGHT_BASE_URL="http://localhost:4173"
    export PLAYWRIGHT_APP_BASE="/"
   ```

   Standardverdier matcher prosjektet vårt (`http://localhost:5173` + `/project2/`).

4. Start testene:

  ```bash
  npm run e2e
  ```

- E2E-testene ligger i `frontend/e2e/` og bruker `playwright.config.ts`.
- NPM-scriptet `e2e` kjører kun Playwright-testene. Unit/integration-testene kjøres med `npm test`.
- Du kan kombinere begge med et script som `"test:all": "vitest && npx playwright test"` hvis ønskelig.

### Hva E2E-testene gjør

- `selectedSongWindow.spec.ts`: åpner forsiden, klikker på første sangkort, tester favoritt-/playlist-flyt i modalen og sikrer at Play-knappen håndterer både lykkede og feilede scenarier.
- `searchFlow.spec.ts`: går direkte til `/search?q=lofi`, bekrefter initiale resultater, klikker «LOAD MORE» for å trigge paginering, og åpner/toggler filterseksjoner (inkludert «Clear»).
- `playlistFlow.spec.ts`: navigerer til `/playlist`, åpner «Create playlist»-skjemaet, legger til en ny spilleliste, og sletter en eksisterende (inkludert håndtering av `confirm`-dialog).

### Tips

- For å debugge, kjør med `npx playwright test --headed` for å se browseren.
- For å kjøre kun én test:

```bash
npx playwright test e2e/selectedSongWindow.spec.ts
```

---

## Backend Testing

We use **MongoDB Memory Server** to create an in-memory database for isolated, fast tests.

### Full GraphQL end-to-end suite

- [`backend/tests/api.test.ts`](../backend/tests/api.test.ts) boots a real ApolloServer with the production schema/resolvers, connects it to MongoMemoryServer, seeds deterministic songs/playlists, and drives every GraphQL query/mutation the frontend relies on.
- The tests span happy paths (pagination, favourites, playlist lifecycle, analytics, songFacets) and error paths (missing songs, nonexistent playlists) so a change anywhere in the stack is caught as users would experience it.
- These backend E2E checks complement the frontend component/page tests and the targeted UI E2E suite for `SelectedSongWindow`.

### Test Statistics

- **Total Backend Tests**: 93 tests (all passing)
  - `resolvers.test.ts`: 46 tests
  - `api.test.ts`: 33 tests
  - `schema.test.ts`: 14 tests
- **Test Categories**:
  - Happy path: ~40 tests
  - Sad path: ~15 tests
  - Edge cases: ~30 tests
  - Snapshot tests: ~8 tests

### Testing Strategy

- **Isolated database** - Each test suite uses a fresh in-memory MongoDB
- **Seeded data** - Tests start with known dataset
- **Clean state** - Database reset between tests
- **Real MongoDB operations** - No mocks, actual queries

### Backend Test Coverage

#### Queries

- **Songs Query** (`Query.songs`)
  - Pagination (offset, limit, edge cases)
  - Filtering (search, genres, artists, year)
  - Sorting (BEST_MATCH, TITLE_ASC, custom sort)
  - Aggregation (facets, statistics)
  - Edge cases (negative offset, zero first, empty filters, large offset)

- **Song Facets Query** (`Query.songFacets`) - **NEW**
  - Happy path: Top 5 artists/genres, search filtering, artistNameSearch, view all (limit > 20)
  - Filtering by selected genres/artists, year, and combinations
  - Sad path: Empty database, no matches, invalid types
  - Edge cases: Empty/whitespace search, case-insensitive search, special characters, null/empty values, limit edge cases

- **Other Queries**
  - Playlists, favourites, searchSongs
  - Analytics (monthlyStats, topSongThisMonth, topArtistsThisMonth, listeningTimelineThisMonth)

#### Mutations

- Error handling (invalid IDs, missing data)
- Data persistence (database updates)
- Return values
- Duplicate handling (e.g., adding same song to playlist twice)

### GraphQL Schema

- **Schema structure snapshots** - Complete schema, types, inputs, enums
- **Schema validation** - **NEW**
  - Required types validation (Song, Playlist, SongsConnection, etc.)
  - Required input types validation (FilterInput, SortInput, CreatePlaylistInput)
  - Required enums validation (SortField, SortOrder, SongSortMode)
  - Field validation (songFacets with artistNameSearch, Song type fields, FilterInput fields)
  - Structure validation (SongsConnection, SongFilterOptions)

### Test Files

#### `resolvers.test.ts` (46 tests)
- **Snapshot Tests** - Resolver structure, response shapes
- **Query.songs** - Pagination, filtering, aggregation
- **Query.songFacets** - **NEW** Comprehensive testing (37 tests)
  - Happy path (15 tests)
  - Sad path (7 tests)
  - Edge cases (15 tests)
- **Query.playlistByName** - Missing playlist handling
- **Mutation.toggleFavourite** - Error handling
- **Mutation.addSongToPlaylist** - Error handling
- **Mutation.logPlay** - Error handling and data persistence
- **Query.monthlyStats** - Empty data and aggregation

#### `api.test.ts` (33 tests) - **UPDATED**
- **Snapshot Tests** - Schema, songs query, playlists, favourites, search, stats
- **Query.songs** - Filtering, facets, sort modes
- **Query.songFacets** - **NEW** End-to-end GraphQL testing (16 tests)
  - Happy path (7 tests)
  - Sad path (3 tests)
  - Edge cases (6 tests)
- **Query.songs Edge Cases** - **NEW** (4 tests)
  - Negative offset, zero first parameter, empty filter arrays, very large offset
- **Playlist lifecycle** - Create, add songs, query, delete
- **Favourites** - Toggle and query
- **Error handling** - Missing resources with clear errors
- **Search** - searchSongs with blank query handling
- **Analytics** - Playback aggregation across queries
- **SelectedSongWindow flows** - Favourites and playlists end-to-end

#### `schema.test.ts` (14 tests) - **UPDATED**
- **Snapshot Tests** - Complete schema, types, inputs, enums, Query/Mutation fields
- **Schema Validation** - **NEW** (8 tests)
  - Required types, inputs, and enums validation
  - Field validation for songFacets, Song type, FilterInput
  - Structure validation for SongsConnection, SongFilterOptions

### Coverage Summary

- **93 total backend tests** (all passing)
- **All GraphQL queries** - Songs, songFacets, playlists, statistics, search
- **All mutations** - Create, update, delete operations
- **Comprehensive edge cases** - Missing data, invalid IDs, empty results, boundary conditions
- **Schema validation** - Structure snapshots and field validation
- **Happy path coverage** - All normal operation flows
- **Sad path coverage** - All error scenarios
- **Edge case coverage** - Boundary conditions, special characters, null/undefined handling
