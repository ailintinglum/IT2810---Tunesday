
# T08 - Project 2 - Tunesday, a music platform
[Open in Virtual Machine](http://it2810-08.idi.ntnu.no/project2)

## Group information

- **Group No:** 8
- **Participants:** Ailin Anjadatter Tinglum, Cecilia Lie, Live Stamnes Dyrland, Nhung Pham

## Technology Stack

The project is built with:

- TypeScript
- CSS
- React
- Vite
- Node v.24.6.X+
- npm v11.+.

## Overview

This repository contains a web application for playing and displaying music. Users can sort songs from different genres and artists, view their playlists in the collapsable sidebar and create new playlists. We have implemented a search field where the users can search for songs, albums and artists they like. The users can add songs to their playlists.Tunesday is intended to be used by a logged in user. This means the users playlists are saved, which is why there already are playlists in the sidebar when running the app.

## Project Structure

The core functionlity is implemented in the `src` folder, which contains the following structure:

- **apollo:** The client and queries for connecting the database to the app and fetching/adding data.
- **components:** Core logic and styling for the different components displayed on the homepage.  
- **contexts:** React Context Providers for managing global application state.
- **hooks:** Reusable code that handles the communication with the GraphQL backend. Handles data fetching, UI states and grouping the songs together by artist or genre.
- **pages:** Contains the different pages except the main page in our app.

In the parent folder, we have files connecting main functionality to a main webpage which is run from the `main.tsx`

- [App.tsx](src/App.tsx) combines the different components onto the main webpage
- [App.css](src/App.css) styling for `App.tsx`
- [main.tsx](src/main.tsx) runs the app
- [index.css](src/index.css) styling for `main.tsx`

## Sustainability
In Release 2, we focused on sustainable development to make the app efficient and maintainable. We have used an architecture based on reusable components that we use through the entire project. `SongCard.tsx`and `ResponsiveLayout.tsx` are examples of these reusable components. We also developed our own types such as `Song.tsx`so we don't have to create a new type for each file. Our network and database usage is reduced by using pagination and server-side limits as you can see in the GraphQL queries. We also use caching with Apollo Client to avoid redundant requests. 

## Use of AI

We utilized AI-based tools, including Claude Sonnet 4 and ChatGPT, to enhance our efficiency and accuracy while implementing complex features. AI assistance was particularly beneficial during the initial stages of the project for exploring recommended approaches.

## How to Run the Project

To run the project locally, follow these steps:

1. Navigate to the `Prosjekt-2` folder:

   ```bash
   cd Prosjekt-2
   ```

2. Install the necessary packages:

   ```bash
   npm install
   npm install @tanstack/react-query
   npm install @tanstack/react-query-devtools
   ```

3. Navigate to the `backend`folder:

   ```bash
   cd backend
   ````

4. Start the backend server:

   ```bash
   npm run dev
   ````

5. Start a new terminal for the development server:

6. Navigate to the `frontend`folder:

   ```bash
   cd frontend
   ````

7. Start the development server:

   ```bash
   npm run dev
   ```
