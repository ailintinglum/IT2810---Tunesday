
# T08 - Project 2 - Tunesday, a music platform
[Open in Virtual Machine](http://it2810-08.idi.ntnu.no/project2)

## Group information

- **Group No:** 8
- **Participants:** Ailin Anjadatter Tinglum, Cecilia Lie, Live Stamnes Dyrland, Nhung Pham

## Overview

This repository contains a prototype og a web application for playing and displaying music, called Tunesday. Users can:
- Browse songs already categorized and sorted based on their genre
- Sort songs from different artists, 
- View their playlists in the collapsable sidebar and create new playlists.
- Add songs to playlists
- Search for songs, genre and artists that they like in the searchfield
- Llisten to the songs in their playlists, and shuffle them. 

Tunesday is intended to be used by a logged in user. This means the users playlists are saved, which is why there already are playlists in the sidebar when running the app.


## Table of Contents

1. [Overview](#overview)
2. [Run Project](#how-to-run-the-project)
3. [Releases](#Releases)
4. [Technology Stack](#technology-stack)
5. [Project Structure](#project-structure)
6. [Sustainability](#sustainability)
7. [Use of AI](#use-of-ai)
 

## Releases

For more information about the different releases, click here:

- [Release 1](docs/release1.md)
- [Release 2](docs/release2.md)
- [Release 3](#docs/release3.md)

## How to Run the Project

To run the project locally, follow these steps:

1. Make sure you are in the root folder `T08-Project-2`:

   ```bash
   cd T08-Project-2
   ```

2. Install the necessary packages:

   ```bash
   npm install
   npm install @tanstack/react-query
   npm install @tanstack/react-query-devtools
   ```

3. Run the project:

   ```bash
   npm run dev
   ```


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

The core functionlity is implemented in the `src` folder within the `frontend`folder, which contains the following structure:

- **apollo:** The client and queries for connecting the database to the app and fetching/adding data.
- **components:** Core logic and styling for the different components displayed on the homepage.  
- **contexts:** React Context Providers for managing global application state.
- **hooks:** Reusable code that handles the communication with the GraphQL backend. Handles data fetching, UI states and grouping the songs together by artist or genre.
- **pages:** Contains the different pages except the main page in our app.
- **types:** Contains the reusable types used several times in the project.


In the parent folder, we have files connecting main functionality to a main webpage which is run from the `main.tsx`

- [App.tsx](src/App.tsx) combines the different components onto the main webpage
- [App.css](src/App.css) styling for `App.tsx`
- [main.tsx](src/main.tsx) runs the app
- [index.css](src/index.css) styling for `main.tsx`

## Sustainability
In Release 2, we focused on sustainable development to make the app efficient and maintainable. We have used an architecture based on reusable components that we use through the entire project. `SongCard.tsx`and `ResponsiveLayout.tsx` are examples of these reusable components. We also developed our own types such as `Song.tsx`so we don't have to create a new type for each file. Our network and database usage is reduced by using pagination and server-side limits as you can see in the GraphQL queries. We also use caching with Apollo Client to avoid redundant requests. 

## Use of AI

We utilized AI-based tools, including Claude Sonnet 4 and ChatGPT, to enhance our efficiency and accuracy while implementing complex features. AI assistance was particularly beneficial during the initial stages of the project for exploring recommended approaches.

## Releases

For more information about the different releases, click here:

- [Release 1](docs/release1.md)
- [Release 2](docs/release2.md)
- [Release 3](#docs/release3.md)
