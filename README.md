
# T08 - Project 2 - Tunesday, a music platform
[Open in Virtual Machine](http://it2810-08.idi.ntnu.no/project2)

## Group information

- **Group No:** 8
- **Participants:** Ailin Anjadatter Tinglum, Cecilia Lie, Live Stamnes Dyrland, Nhung Pham

## Overview

This repository contains a prototype of a web application for playing and displaying music, called Tunesday. Users can:
- Browse songs already categorized and sorted based on their genre
- View their created playlists in the collapsable sidebar and create new playlists.
- Add songs to playlists
- Search for songs, genres and artists that they like in the search field
- Sort and filter the search result 
- Listen to the songs in their playlists, and shuffle them. 
- Favourite songs and see all their favourite songs in a list
- Learn about their statistics like most listened to song, favourite artists etc.

Tunesday is intended to be used by a logged in user. This means the users playlists are saved, which is why there already are playlists in the sidebar when running the app, aswell as stats and favourited songs. We decided not to implement authentication/login because we wanted to focus on manipulation of data.


## Table of Contents

1. [Overview](#overview)
2. [Run Project](#how-to-run-the-project)
3. [Releases](#Releases)
4. [Technology Stack](#technology-stack)
5. [Project Structure](#project-structure)
6. [Code design and quality](#Code-design-and-quality)
7. [Tests](#tests)
8. [Sustainability and optimization](#Sustainability-and-optimization)
9. [Web accessibility](#web-accessibility)
10. [Git-use](#git-use-and-development-process)
11. [Use of AI](#use-of-ai)
 

## Releases

For more information about the different releases, click here:

- [Release 1](docs/release1.md)
- [Release 2](docs/release2.md)
- [Release 3](#docs/release3.md)

## How to Run the Project

To run the project locally, follow these steps:

Make sure you are on NTNU's Wifi, if not, use VPN. The server will not run without it.


1. Make sure you are  in the root folder `T08-Project-2`:

   ```bash
   cd T08-Project-2
   ```

2. Cd into the backend folder
   ```bash
   cd backend
   ```

3. Install the necessary packages and run the backend:

   ```bash
   npm install
   npm run build
   npm run dev
   ```

4. Open a new terminal and navigate to the frontend folder

   ```bash
   cd frontend
   ```

5. Install the necessary packages:

   ```bash
   npm install
   npm run build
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

The core functionality is implemented in the `src` folder within the `frontend` folder, which contains the following structure:

- **apollo:** The client and queries for connecting the database to the app and fetching/adding data.
- **components:** Core logic and styling for the different components displayed on the homepage.  
- **contexts:** React Context Providers for managing global application state.
- **hooks:** Reusable code that handles the communication with the GraphQL backend. Handles data fetching, UI states and grouping the songs together by artist or genre.
- **pages:** Contains the different pages except the main page in our app.
- **types:** Contains the reusable types used several times in the project.

We also have files connecting main functionality to a main webpage which is run from the `main.tsx`

- [App.tsx](src/App.tsx) combines the different components onto the main webpage
- [App.css](src/App.css) styling for `App.tsx`
- [main.tsx](src/main.tsx) runs the app
- [index.css](src/index.css) styling for `main.tsx`

The frontend tests that is testing the components is inside the `test`folder within the `frontend`folder

- **ResponsiveLayout.Test.tsx:**
- **SongCard.test.tsx:**

The backend and database functionality is implemented inside the `src` folder within the `backend`folder, which contains the

- **index:** This file is responsible for bootstrapping the backend of our application. Mening, it starts and configures the Apollo GraphQL server and connects it to MongoDB.
- **resolvers:** This file defines all the GraphQL resolvers that connect the Apollo Server to the MongoDB database, handling how data is fetched, filtered, created, and updated for songs, playlists, and user statistics. It includes query and mutation logic for core features like browsing songs, managing playlists, tracking plays, and generating analytics for the Tunesday music platform.
- **schema:** This file defines the GraphQL schema for the Tunesday backend — it describes the data structure (types like Song, Playlist, and MonthlyStats) and the operations (queries and mutations) that clients can perform. In short, it acts as the contract between the frontend and backend, specifying exactly what data can be requested or modified and how it’s organized in the GraphQL API.

The end-2-end test of the backend and server is implemented inside the `test` folder within the `backend`folder. It contains:

- **api.test:** 
- **resolvers.test** 


## Code design and quality 
### Backend
For Tunesday, our React + TypeScript music platform, we chose to build our backend using MongoDB combined with GraphQL and Apollo Client. This decision was driven by our need for flexibility, performance, and ease of integration with our frontend.

We chose MongoDB because of its document-based and schema-flexible nature, which fits well with the dynamic and relational structure of our data such as songs and playlists. The ability to store nested objects and arrays directly (for example playlists containing song objects) made data modeling both intuitive and efficient. Additionally, MongoDB’s scalability and cloud hosting options (like Atlas) made it a practical choice for future expansion. Since Tunesday’s frontend displays complex, interconnected data, for example user playlists with nested songs and artist details, GraphQL allows the client to request exactly the data it needs in a single query. This reduces overfetching and simplifies communication between the frontend and backend.

On the frontend, we used Apollo Client to handle GraphQL queries and state management. Apollo integrates seamlessly with React and TypeScript, providing a strongly-typed API layer and simplifying data synchronization between the UI and the backend. Features like caching and automatic updates made the user experience smoother and more responsive, especially when favoriting songs, creating playlists, or filtering content.

### Design
In the beginning for the development, our group made a Figma with all pages and components, and their following design. This made the development process easier, as we all agreed on how the design should be early on. 

Link to figma: https://www.figma.com/design/DvdEKPGsG9D9JsZiWsZ2Lf/Musikk?node-id=0-1&t=rJ3ZNWXPVEpSJYhr-1

We landed on a dark and neon design because we think it matches the feel of the music world. We landed on a dark background with a neon pink color and a neon orange color on the details. The titles and text is a warm-white color, with darker versions on less important text like the songs artist. In this way, the most important text and headers like song titles and page-titles are the most visible, while lesser important data like song-artist are more in the background.

## Components
Our projects arcitechture is based on resuable components. We therefore tried to make simple and basic components that could easily be used several places in the project. Our most reused component is the `MainButton.tsx` component, which is a flexible circular icon button that can be customized with different sizes (xs, sm, md, lg), visual variants (outline, solid, outlineFill, plain), color tones (pink, orange, cream), and custom icons. It also accepts standard button props like onClick and disabled, making it easy to create consistent, accessible buttons throughout the application. In this way, we do not need to make a new button component for all the different buttons we have in our project, because they all import this basic button.

### Use of context
In our project we use one context: SideBarContext. We know use of context can be demanding for the application, but we decided that since the sidebar is keeping a lot of state, it makes sense to use a context here.

## Tests

To run tests locally:

1. Cd into the backend folder:

   ```bash
   cd backend
   ```

2. run tests
   ```bash
   npm run test
   ```

3. then go back to root and cd into frontend folder

   ```bash
   cd ..
   cd frontend
   ```

4. run tests

   ```bash
   npm run test
   ```


The backend has by release 3, two compregensive test suites using Vitest and MongoDB memory server for isolated and fast testing. 
- `resolvers.test.ts` is a unit test for graphql resolvers. It tests individual GraphQL resolver functions in isolation, aswell as database operations without hitting a real MongoDB instance.
- `api.test.ts`is a end-2-end GraphQL API test thats uses Vitests,apollo server and mongoDB memory server. It tests the complete GraphQL API as a client would use it with full request-response cycle including schema validation, resolver execution, and data formatting.

The frontend has by release 3 two component tests using Vitest and React Testing Library.
- `SongCard.test.tsx` is a component unit test that tests the SongCard components rendering and interaction behavior. 
- `ResponsiveLayout.test.ts` is a component integration test with context mocking. It tests the ResponsiveLayout components responsive margin behaviour based on sidebar state.

Since this release was focusing more on sustainability and accessibility, we decided to not prioritize full test coverage of all components etc. This will be done by the next release.

For testing and ensuring the code quality is optimal, we use ESLint and Prettier.




## Sustainability and optimization
While building our application, we have carefully designed our components and architecture to be both performance-optimized and sustainable for long-term maintenance. Key strategies include:
1. #### Memoization
      We use the `useMemo` hook to save values that are unnecessary to recalculate on every render. 
      For example, in the SongCard component, formatting the song duration and calculating the font size based on the title length are memoized. This ensures that these computations only run when the relevant data (duration or title) changes, reducing unnecessary work for React.
2. #### Reuse of components
      In our project we used an achitecture based on reusable components that we use throughout the entire project. `SongCard.tsx`and `ResponsiveLayout.tsx` are examples of these reusable components. We also developed our own types such as `Song.ts` and `Playlist.ts`so we don't have to create a new type for each file. Our network and database usage is reduced by using pagination and server-side limits as you can see in the GraphQL queries. 

      Our most reused component is the `MainButton.tsx`component as described underneath #Components. Without this reusable component, we would have need up to 8 more components for each button used in our project. A usable component also makes it easier to maintain as bug fixes and improvements only need to happen in one place. So for future developers it is a lot easier to maintain 1 button file instead of potentially 20+ separate button files, it can therefore reduce a lot of potential code.

      These reusable components leads to minimal re-renders, they only compute the necessary classes based on props and they reduce the amount of CSS needed, for example all button styles are already defined once in the component and not scattered across files.
3. #### Caching
      We also use caching with Apollo Client to avoid redundant requests.


## Web Accessibility
To make sure our application has a universal design so most people can use it, we made sure all our buttons have aria-label for screen readers. Since all buttons use the `MainButton.tsx`component, they also have a built-in focus state because `focus-visible:ring-2`is applied to all instances. We also made it easy to use our features by ensuring the keyboard could be used instead of the mouse. For example, the search field can use ENTER to search and ESCAPE to close it.

Another thing we did was making sure the text is readable. We changed the font of the most important data like song title and the top 3 most listened to artists, to Sans to make it easier to read for people with for example dyslexia (https://www.dyslexiauk.co.uk/the-font-of-all-knowledge/). We also made sure the most important titles are bigger, like the song-category, titles and headers.


## Git-use and development process
We decided early in the development process on some rules about how issues and commits should be. We started making a template for issues:
- Category:short summary of the issue
- For example: Feature:add-favourite-button

Our template for commits were pretty much the same, only with an added field for where in the code the changes are and a longer description of the changes made: 
- Category(where in code):description
- For example: Fix(ui):Changed the font from Impact to Sans on the song titles for accessibility

We later on figured that the issues template containing a category was not necessary, because often the changes are being made several places in the code.
We agreed early on that code review is one of the most important things for our project, and that no pull request should be merged before another teammate reviews the code. This resulted in a very good reviewing process, and a lot of merge conflicts, bugs and mistakes were avoided.

Another factor resulting in a good and effective development process are the way we decided on and used issues. After every release, we decided which issues we needed to focus on for the next release, aswell as who should be working on them, how to solve the problem and how we wanted it to look. This worked well, because now everyone was up to date about where we where in the development process and what needed to be done. 


## Use of AI

We utilized AI-based tools, including Claude Sonnet 4 and ChatGPT, to enhance our efficiency and accuracy while implementing complex features. AI assistance was particularly beneficial during the initial stages of the project for exploring recommended approaches. AI-tools were also helpful in the process of debugging the code.
