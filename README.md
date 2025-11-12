
# T08 - Project 2 - Tunesday, a music platform

[Open in Virtual Machine](http://it2810-08.idi.ntnu.no/project2)

## Group information

- **Group No:** 8
- **Participants:** Ailin Anjadatter Tinglum, Cecilia Lie, Live Stamnes Dyrland, Nhung Pham

## Overview

This repository contains a prototype of a web application for playing and displaying music, called Tunesday. Users can:

- Browse songs already categorized and sorted based on their genre
- Sort songs from different artists,
- View their playlists in the collapsable sidebar and create new playlists.
- Add songs to playlists
- Search for songs, genres and artists that they like in the search field
- Listen to the songs in their playlists, and shuffle them.

Tunesday is intended to be used by a logged in user. This means the users playlists are saved, which is why there already are playlists in the sidebar when running the app.

## Table of Contents

1. [Overview](#overview)
2. [Releases](#releases)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Run Project](#how-to-run-the-project)
6. [Run tests](#how-to-run-tests)
7. [Sustainability](#sustainability)
8. [Use of AI](#use-of-ai)

## Releases

For more information about the different releases, click here:

- [Release 1](docs/release1.md)
- [Release 2](docs/release2.md)
- [Release 3](docs/release3.md)
- [Release 4](docs/release4.md)

## Technology Stack

The project is built with:

### Frontend

#### Framework & runtime

- React/react-dom 19.1.1
- Node v.24.6.X+
- npm v11.+.

#### Bundler/dev server

- Vite 7.1.7

#### Language

- TypeScript 5.8.3

#### Styling/Ui

- Tailwindcss 4.1.13
- @tailwindcss/vite 4.1.13
- tw-animate-css 1.3.8

#### GraphQL / API

- @apollo/client 3.14.0
- graphql 16.11.0

#### State / data fetching

- @tanstack/react-query 5.90.2

#### Routing / icons / helpers

- react-router-dom 7.9.2
- lucide-react 0.544.0
- clsx 2.1.1
- tailwind-merge 3.3.1

#### Dev / lint / format

- eslint 9.36.0
- prettier 3.6.2

### Backend

#### GraphQL server & HTTP

- @apollo/server 5.0.0
- graphql 16.11.0
- express 5.1.0
- cors 2.8.5

#### Database

- mongoDB 6.20.0

## Project Structure

The core functionality is implemented in the `src` folder within the `frontend` folder, which contains the following structure:

- [apollo](frontend/src/apollo/): The client and queries for connecting the database to the app and fetching/adding data.
- [components](frontend/src/components/): Core logic and styling for the different components displayed on the homepage.  
- [contexts](frontend/src/contexts/): React Context Providers for managing global application state.
- [hooks](frontend/src/hooks/): Reusable code that handles the communication with the GraphQL backend. Handles data fetching, UI states and grouping the songs together by artist or genre.
- [pages](frontend/src/pages/): Contains the different pages except the main page in our app.
- [types](frontend/src/types/): Contains the reusable types used several times in the project.

In addition, we have files connecting core functionality to the entry point that runs from `main.tsx`:

- [App.tsx](src/App.tsx) combines the different components onto the main webpage
- [App.css](src/App.css) styling for `App.tsx`
- [main.tsx](src/main.tsx) runs the app
- [index.css](src/index.css) styling for `main.tsx`

The `backend` folder contains the GraphQL API and related tooling, these are implemented in the [src](backend/src/) folder:

- [index.ts](backend/src/index.ts): bootstraps the Apollo Server instance and wires up Express, CORS, and MongoDB connectivity.
- [schema.ts](backend/src/schema.ts)defines the `Song`, `Playlist`, `Query`, and `Mutation` types that the frontend consumes.
- [resolvers.ts](backend/src/resolvers.ts) implements the resolver functions that fetch songs, playlists, favourites, and log playback events.

Each side (`frontend` and `backend`) has its own `package.json`, lint configuration, and test setup, so remember to install dependencies and run scripts from the respective subfolder.

## How to Run the Project

To run the project locally, follow these steps:

1. Make sure you are in the root folder `T08-Project-2`:

   ```bash
   cd T08-Project-2
   ```

2. Navigate to the `backend` folder and install the necessary packages

   ```bash
   cd backend
   npm install
   ```

3. Run the backend:

   ```bash
   npm run dev
   ```

4. Open a new terminal
5. Navigate to the `frontend` folder and install the necessary packages

   ```bash
   cd frontend
   npm install
   ```

6. Run the project:

   ```bash
   npm run dev
   ````

7. Click the link, `http://localhost:5173/project2/` in your terminal, to open the application in your browser

## Testing

This project is tested with Vitest through snapshot test. The tests are implemented in its corresponding folder. For `frontend`, see [Frontend tests](frontend/tests/) and for `backend`, see [backend](backend/tests/). For more information about the tests implemented for this project, see the [testing](docs/testing.md) documentation.

### How to run tests

1. Navigate to the folder you want to run tests for from the root folder `T08-Project-2`

   **backend:**

   ```bash
   cd backend
   ```

   **frontend:**

   ```bash
   cd frontend
   ```

2. Run the tests

   ```bash
   npm run test
   ```

## Sustainability

When developing the application, we focused on sustainable development to make the app efficient and maintainable.

We have used an architecture based on reusable components that we use through the entire project. [SongCard](frontend/src/components/SongCard.tsx), [MainButton](frontend/src/components/MainButton.tsx) and [ResponsiveLayout](frontend/src/components/ResponsiveLayout.tsx) are examples of these reusable components. We also developed our own types such as [Song](frontend/src/types/Song.ts) so we don't have to create a new type for each file.

Our network and database usage is reduced by using pagination, lazy loading, and server-side limits as you can see in the [GraphQL queries](frontend/src/apollo/queries.ts); every `GET_SONGS` request specifies `first`/`offset`, filters, and sort keys so the [resolver](backend/src/resolvers.ts) turns them into MongoDB `skip`/`limit` operations before it returns the matching rows, counts, and facet buckets. We only request another chunk when the UI actually needs more rows (e.g., the user scrolls or changes filters), which keeps idle tabs from hammering the API.
On the client side, our [Apollo](frontend/src/apollo/) setup merges incoming pages in the [InMemoryCache](frontend/src/apollo/client.ts), runs `cache-first`/`cache-and-network` fetch policies, and reuses query results when components remount, so toggling between routes or reopening the browser rarely triggers redundant network calls.

Our frontend features a dark color scheme with minimal motion. This reduces eye strain during longer listening sessions, lowers perceived flicker for users with photosensitivity, and keeps GPU work low on battery-powered devices. Avoiding flashy animations also means the browser redraws fewer pixels per frame, saving energy over time. Reusing shared components (e.g., [ResponsiveLayout](frontend/src/components/ResponsiveLayout.tsx), [SongCard](frontend/src/components/SongCard.tsx)) and memoized hooks prevents unnecessary re-renders and keeps the UI smooth even on older hardware, further reducing wasted CPU/GPU cycles.

## Use of AI

We utilized AI-based tools, including Claude Sonnet 4 and ChatGPT, to enhance our efficiency and accuracy while implementing complex features. AI assistance was particularly beneficial during the initial stages of the project for exploring recommended approaches. For more information about how we have used AI in the development of this project, please see the [AI tools](docs/ai_tools.md) documentation.
