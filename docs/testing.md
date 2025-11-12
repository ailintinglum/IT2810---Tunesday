# Testing - Project 2

This document outlines our testing strategy, setup, and implementation for both the frontend and backend of the Tunesday application. We use **Vitest** as our primary testing framework for both parts of the application, ensuring consistency and leveraging modern testing capabilities.

## Table of Contents

- [Test Framework Setup](#test-framework-setup)
- [Frontend Testing](#frontend-testing)
- [Backend Testing](#backend-testing)
- [Browser and Device Testing](#browser-and-device-testing)
- [Running Tests](#running-tests)

---

## Test Framework Setup

### Why Vitest?

We chose **Vitest** as our testing framework for several reasons:

1. **Native ESM support** - Works seamlessly with our modern build setup using Vite
2. **Fast execution** - Leverages Vite's transformation pipeline for rapid test runs
3. **Jest-compatible API** - Familiar syntax for developers experienced with Jest
4. **Built-in TypeScript support** - No additional configuration needed
5. **Watch mode** - Efficient re-running of tests during development
6. **Snapshot testing** - Built-in support for component snapshot tests

### Frontend Configuration

The frontend testing environment is configured in `frontend/vitest.config.ts`:

```typescript
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    css: true,
    include: ["tests/**/*.{test,spec}.{ts,tsx}"],
  },
});
```

**Key configuration choices:**

- **`environment: "jsdom"`** - Simulates a browser environment for React component testing
- **`globals: true`** - Enables global test APIs (describe, it, expect) without imports
- **`setupFiles`** - Configures testing library extensions before each test file
- **`css: true`** - Allows importing CSS files in component tests

The setup file (`frontend/tests/setup.ts`) imports `@testing-library/jest-dom/vitest` to provide additional DOM matchers like `toBeInTheDocument()`.

### Backend Configuration

The backend testing environment is configured in `backend/vitest.config.ts`:

```typescript
export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    dir: "tests",
    coverage: {
      enabled: false,
    },
    reporters: ["default"],
  },
});
```

**Key configuration choices:**

- **`environment: "node"`** - Uses Node.js environment for server-side testing
- **`dir: "tests"`** - Specifies the test directory location

---

## Frontend Testing

Our frontend testing strategy covers component rendering, user interactions, state management, and custom hooks. All tests use **mock data** to avoid dependencies on the actual database or backend API.

### Testing Libraries

We use the following testing libraries:

- **Vitest** - Test runner and assertion library
- **@testing-library/react** - React component testing utilities
- **@testing-library/jest-dom** - Custom DOM matchers
- **jsdom** - DOM implementation for Node.js

### Component Testing

We test React components by verifying:

1. **Props handling** - Components render correctly based on input props
2. **State management** - Internal state changes work as expected
3. **User interactions** - Click handlers, input changes, and form submissions
4. **Conditional rendering** - Components show/hide elements based on state or props

#### Example: SongCard Component Test

```typescript
describe("SongCard", () => {
  const baseProps = {
    title: "Song A",
    artist: "Artist X",
    album: "Album Z",
    durationSec: 187,
    coverUrl: "https://example.com/cover.jpg",
  };

  it("renders title and artist and formats duration", () => {
    render(<SongCard {...baseProps} />);
    expect(screen.getByText("Song A")).toBeInTheDocument();
    expect(screen.getByText("Artist X")).toBeInTheDocument();
    expect(screen.getByText("Time:")).toBeInTheDocument();
  });

  it("calls onClick when card is clicked", () => {
    const onClick = vi.fn();
    render(<SongCard {...baseProps} onClick={onClick} />);
    const card = screen.getAllByRole("button")[0];
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
```

**What we test:**

- **Props rendering** - Title, artist, and duration are displayed correctly
- **User interaction** - Click events trigger the provided callback
- **Mock functions** - Using `vi.fn()` to verify event handlers are called

#### Example: SearchFiltersPanel Component Test

```typescript
describe("SearchFiltersPanel", () => {
  it("shows a clear button only when filters are active", () => {
    const onClear = vi.fn();
    const { rerender } = render(
      <SearchFiltersPanel
        filters={baseFilters}
        selectedArtists={[]}
        selectedGenres={[]}
        onToggleArtist={() => {}}
        onToggleGenre={() => {}}
        onClear={onClear}
        hasActiveFilters={true}
        query=""
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /clear/i }));
    expect(onClear).toHaveBeenCalledTimes(1);

    rerender(<SearchFiltersPanel {...props} hasActiveFilters={false} />);
    expect(screen.queryByRole("button", { name: /clear/i })).not.toBeInTheDocument();
  });

  it("allows expanding sections and toggling checkboxes", () => {
    const onToggleArtist = vi.fn();
    render(<SearchFiltersPanel {...props} onToggleArtist={onToggleArtist} />);

    fireEvent.click(screen.getByRole("button", { name: /artists/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: /adele/i }));

    expect(onToggleArtist).toHaveBeenCalledWith("Adele");
  });
});
```

**What we test:**

- **Conditional rendering** - Clear button only appears when filters are active
- **User interactions** - Accordion expansion and checkbox toggling
- **State-dependent UI** - Component updates based on prop changes

### Snapshot Testing

We use **snapshot tests** to detect unintended UI changes. Snapshots capture the rendered component output and compare it against a stored baseline.

#### How Snapshot Tests Work

1. **First run** - Vitest creates a snapshot file with the component's rendered output
2. **Subsequent runs** - Vitest compares the current output to the stored snapshot
3. **On mismatch** - Test fails, allowing developers to review and update if intentional

#### Example Snapshot Test

```typescript
it("matches snapshot for default state", () => {
  const { container } = render(<SongCard {...baseProps} />);
  expect(container.firstChild).toMatchSnapshot();
});
```

**Benefits:**

- Catches unintended visual regressions
- Quick to write and maintain
- Documents expected component structure

**When to update snapshots:**

- After intentional UI changes, run `npm test -- -u` to update snapshots
- Review changes carefully to ensure they are intentional

### Custom Hooks Testing

We test custom hooks using `@testing-library/react`'s `renderHook` utility.

#### Example: useSongs Hook Test

```typescript
describe("useSongs", () => {
  it("passes variables to useQuery and unwraps data payloads", () => {
    const sampleSongs: Song[] = [
      {
        id: "1",
        title: "One",
        artist: "Artist",
        // ... more fields
      },
    ];

    mockUseQuery.mockReturnValue({
      data: { songs: { songs: sampleSongs, totalCount: 10 } },
      loading: false,
      error: undefined,
    });

    const { result } = renderHook(() =>
      useSongs({ first: 20, offset: 5, filter: { genre: "Pop" } }),
    );

    expect(result.current.songs).toEqual(sampleSongs);
    expect(result.current.totalCount).toBe(10);
  });

  it("defaults to empty arrays when no data is present", () => {
    mockUseQuery.mockReturnValue({
      data: undefined,
      loading: true,
      error: { message: "boom" },
    });

    const { result } = renderHook(() => useSongs());
    expect(result.current.songs).toEqual([]);
    expect(result.current.totalCount).toBe(0);
  });
});
```

**What we test:**

- **Hook return values** - Correct data transformation and defaults
- **Error handling** - Graceful degradation when data is unavailable
- **Apollo Client integration** - Variables are passed correctly

### Mocking Strategy

We use **mocking** extensively to ensure tests are isolated and don't depend on external services.

#### Mocking Apollo Client

```typescript
const mockUseQuery = vi.fn();

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: (...args) => mockUseQuery(...args),
  };
});
```

**Why we mock:**

- **Isolation** - Tests don't require a running backend
- **Speed** - No network calls, tests run instantly
- **Reliability** - Tests aren't affected by backend changes
- **Control** - We can simulate edge cases (errors, empty data, etc.)

#### Mock Data

All tests use predefined mock data instead of fetching from the database:

```typescript
const baseFilters: SongFilterOptions = {
  artists: [
    { value: "Adele", count: 12 },
    { value: "Lorde", count: 5 },
  ],
  genres: [
    { value: "Pop", count: 20 },
    { value: "Indie", count: 3 },
  ],
};
```

### Test Coverage

Our frontend tests cover:

- **16 components** - All major UI components
- **4 custom hooks** - Data fetching and state management
- **5 pages** - All application routes
- **1 context** - SidebarContext for global state
- **Type validation** - Domain type tests

---

## Backend Testing

Our backend testing strategy focuses on GraphQL resolvers, database operations, and data aggregation logic. We use **MongoDB Memory Server** to create an in-memory database for isolated, fast tests.

### Testing Strategy

We test the backend by:

1. **Isolated database** - Each test suite uses a fresh in-memory MongoDB instance
2. **Seeded data** - Tests start with a known dataset
3. **Clean state** - Database is reset between tests
4. **Real MongoDB operations** - Tests use actual MongoDB queries, not mocks

### MongoDB Memory Server

We use `mongodb-memory-server` to create a temporary MongoDB instance that runs entirely in memory.

**Benefits:**

- **Fast** - No disk I/O, tests run quickly
- **Isolated** - Each test suite has its own database
- **No setup required** - No need to install or configure MongoDB locally
- **Realistic** - Tests use real MongoDB operations

#### Test Setup Example

```typescript
describe("resolvers", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    client = new MongoClient(mongo.getUri());
    await client.connect();
    db = client.db("tunesday-test");
  });

  afterAll(async () => {
    await client.close();
    await mongo.stop();
  });

  beforeEach(async () => {
    await songsCollection.deleteMany({});
    await songsCollection.insertMany(baseSongs);
  });
});
```

**Setup lifecycle:**

1. **`beforeAll`** - Create memory database, connect client
2. **`beforeEach`** - Reset collections, insert seed data
3. **Test execution** - Run test with clean database state
4. **`afterAll`** - Close connections, stop memory server

### Resolver Testing

We thoroughly test all GraphQL resolvers to ensure correct data fetching, mutations, and error handling.

#### Query Testing

```typescript
describe("Query.songs", () => {
  it("returns empty array when offset exceeds total", async () => {
    const result = await resolvers.Query.songs(
      null,
      { first: 5, offset: 10 },
      getContext(),
    );

    expect(result.totalCount).toBe(baseSongs.length);
    expect(result.songs).toHaveLength(0);
  });

  it("applies search and genre filtering together", async () => {
    const result = await resolvers.Query.songs(
      null,
      { filter: { search: "Express", genre: "Electronic" } },
      getContext(),
    );

    expect(result.totalCount).toBe(1);
    expect(result.songs[0]?.id).toBe(songIds.midnight.toHexString());
  });
});
```

**What we test:**

- **Pagination** - Offset and limit work correctly
- **Filtering** - Search and genre filters combine properly
- **Aggregation** - Artist and genre facets are computed correctly

#### Mutation Testing

```typescript
describe("Mutation.toggleFavourite", () => {
  it("throws when toggling a non-existing song", async () => {
    await expect(
      resolvers.Mutation.toggleFavourite(
        null,
        { id: new ObjectId().toHexString() },
        getContext(),
      ),
    ).rejects.toThrow("Song not found");
  });
});

describe("Mutation.logPlay", () => {
  it("records stats documents for valid songs", async () => {
    const ok = await resolvers.Mutation.logPlay(
      null,
      { songId: songIds.aurora.toHexString(), durationSec: 90 },
      getContext(),
    );

    expect(ok).toBe(true);
    const entry = await statsCollection.findOne({ songId: songIds.aurora });
    expect(entry).not.toBeNull();
  });
});
```

**What we test:**

- **Error handling** - Invalid inputs throw appropriate errors
- **Data persistence** - Mutations correctly update the database
- **Return values** - Resolvers return expected data structures

#### Aggregation Testing

```typescript
describe("Query.monthlyStats", () => {
  it("aggregates top song and artists when stats exist", async () => {
    await playsCollection.insertMany([
      { songId: "1", artist: "Freya Sol", durationSec: 120 },
      { songId: "2", artist: "Oslo Lines", durationSec: 360 },
    ]);

    const stats = await resolvers.Query.monthlyStats(null, {}, getContext());

    expect(stats.topSong?.title).toBe("Midnight Express");
    expect(stats.topArtists.map((a) => a.artist)).toContain("Oslo Lines");
  });
});
```

**What we test:**

- **Complex aggregations** - MongoDB pipelines produce correct results
- **Empty states** - Queries handle missing data gracefully
- **Data integrity** - Aggregated values are accurate

### Backend Test Coverage

Our backend tests cover:

- **All GraphQL queries** - Songs, playlists, statistics
- **All mutations** - Create, update, delete operations
- **Edge cases** - Missing data, invalid IDs, empty results
- **Database operations** - CRUD operations work correctly

---

## Browser and Device Testing

We have manually tested the application across multiple browsers and devices to ensure cross-platform compatibility and responsive design.

### Desktop Browsers

| Browser         | Version        | Status | Notes                              |
| --------------- | -------------- | ------ | ---------------------------------- |
| Chrome          | Latest (v131+) | Pass   | Fully functional, primary browser  |
| Firefox         | Latest (v132+) | Pass   | Fully functional                   |
| Safari          | Latest (v18+)  | Pass   | Fully functional                   |
| Edge            | Latest (v131+) | Pass   | Chromium-based, works like Chrome  |

**Testing focus:**

- Layout rendering and responsive breakpoints
- Audio playback functionality
- GraphQL queries and mutations
- CSS Grid and Flexbox layouts
- Interactive components (modals, tooltips, accordions)

### Mobile Devices

| Device          | OS/Browser        | Screen Size | Status | Notes                          |
| --------------- | ----------------- | ----------- | ------ | ------------------------------ |
| iPhone 13       | iOS 17 / Safari   | 390x844     | Pass   | Touch interactions work well   |
| iPhone 12 Mini  | iOS 16 / Safari   | 375x812     | Pass   | Small screen layout verified   |
| Samsung Galaxy  | Android / Chrome  | 412x915     | Pass   | Fully functional               |
| iPad Air        | iOS 17 / Safari   | 820x1180    | Pass   | Tablet layout works correctly  |

**Testing focus:**

- Responsive layout adjustments (mobile/tablet/desktop)
- Touch interactions (tap, swipe, scroll)
- Bottom navigation on mobile
- Sidebar behavior on different screen sizes
- Audio player controls on small screens
- Modal and dialog accessibility

### Responsive Design Testing

Our application uses a responsive layout system (`ResponsiveLayout` component) that adapts to different screen sizes:

- **Mobile** (< 768px): Bottom navigation, compact layout
- **Tablet** (768px - 1024px): Sidebar with toggle, medium layout
- **Desktop** (> 1024px): Always-visible sidebar, full layout

**Breakpoint testing:**

- Navigation switches between bottom bar and sidebar
- Song lists adjust from cards to table view
- Charts and statistics resize appropriately
- Modals and dialogs remain usable at all sizes

### Accessibility Testing

We've tested basic accessibility features:

- **Keyboard navigation** - All interactive elements are keyboard accessible
- **Focus indicators** - Clear visual focus states
- **ARIA labels** - Screen reader support for icons and buttons
- **Semantic HTML** - Proper heading hierarchy and landmarks

---

## Running Tests

### Frontend Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode (re-runs on file changes)
npm run test:watch

# Run tests with coverage
npm run test -- --coverage

# Update snapshots
npm test -- -u
```

### Backend Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode
npm run test:watch
```

### Running All Tests

From the project root, you can run both frontend and backend tests:

```bash
# Run frontend tests
cd frontend && npm test

# Run backend tests
cd backend && npm test
```

---

## Summary

Our testing strategy ensures code quality and reliability through:

1. **Comprehensive unit tests** - All components, hooks, and resolvers are tested
2. **Snapshot testing** - UI changes are tracked and reviewed
3. **Isolated testing** - Mocking prevents external dependencies
4. **Cross-browser compatibility** - Tested on mainstream browsers and devices
5. **Continuous integration** - Tests run automatically on every commit

This approach gives us confidence that the application works correctly across different environments and that changes don't introduce regressions.
