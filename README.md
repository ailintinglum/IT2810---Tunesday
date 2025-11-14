# T08 - Project 2 - Tunesday, a music platform


[Open in Virtual Machine](http://it2810-08.idi.ntnu.no/project2)

## Group information

- **Group No:** 8
- **Participants:** Ailin Anjadatter Tinglum, Cecilia Lie, Live Stamnes Dyrland, Nhung Pham

## Overview

This repository contains a prototype of a web application for playing and displaying music, called Tunesday. Users can:


- Browse songs already categorized and sorted based on their genre
- View their created playlists in the collapsable sidebar and create new playlists
- Add songs to playlists
- Search for songs, genres and artists that they like in the search field
- Sort and filter the search result
- Listen to the songs in their playlists and from the song card, and shuffle them
- Favourite songs and see all their favourite songs in a list
- Learn about their statistics like most listened to song, favourite artists etc.

Tunesday is intended to be used by a logged in user. This means the users playlists are saved, which is why there already are playlists in the sidebar when running the app, aswell as stats and favourited songs. We decided not to implement authentication/login because we wanted to focus on manipulation of data.

## Table of Contents

1. [Overview](#overview)
2. [Releases](#releases)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Run Project](#how-to-run-the-project)
6. [Run tests](#how-to-run-tests)
7. [Code design and quality](#code-design-and-quality)
8. [Sustainability and optimization](#sustainability-and-optimization)
9. [Web Accessibility](#Web-accessibility)
10. [Limitations](#limitations)
11. [Use of AI](#use-of-ai)

## Releases

For more information about the different releases, click here:

- [Release 1](docs/release1.md)
- [Release 2](docs/release2.md)
- [Release 3](docs/release3.md)
- [Release 4](docs/release4.md)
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
- [apollo](frontend/src/apollo/): The client and queries for connecting the database to the app and fetching/adding data.
- [components](frontend/src/components/): Core logic and styling for the different components displayed on the homepage.
- [contexts](frontend/src/contexts/): React Context Providers for managing global application state.
- [hooks](frontend/src/hooks/): Reusable code that handles the communication with the GraphQL backend. Handles data fetching, UI states and grouping the songs together by artist or genre.
- [pages](frontend/src/pages/): Contains the different pages except the main page in our app.
- [types](frontend/src/types/): Contains the reusable types used several times in the project.

In addition, we have files connecting core functionality to the entry point that runs from `main.tsx`:
In addition, we have files connecting core functionality to the entry point that runs from `main.tsx`:

- [App.tsx](src/App.tsx) combines the different components onto the main webpage
- [App.css](src/App.css) styling for `App.tsx`
- [main.tsx](src/main.tsx) runs the app
- [index.css](src/index.css) styling for `main.tsx`

The `backend` folder contains the backend and database functionality, these are implemented in the [src](backend/src/) folder, which contains the:
The `backend` folder contains the backend and database functionality, these are implemented in the [src](backend/src/) folder, which contains the:

- [index.ts](backend/src/index.ts): This file is responsible for bootstrapping the backend of our application. Meaning, it starts and configures the Apollo GraphQL server and connects it to MongoDB.
- [schema.ts](backend/src/schema.ts): : This file defines the GraphQL schema for the Tunesday backend. It describes the data structure (types like Song, Playlist, and MonthlyStats) and the operations (queries and mutations) that clients can perform. In short, it acts as the contract between the frontend and backend, specifying exactly what data can be requested or modified and how it’s organized in the GraphQL API.
- [resolvers.ts](backend/src/resolvers.ts) This file defines all the GraphQL resolvers that connect the Apollo Server to the MongoDB database, handling how data is fetched, filtered, created, and updated for songs, playlists, and user statistics. It includes query and mutation logic for core features like browsing songs, managing playlists, tracking plays, and generating analytics for the Tunesday music platform.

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
   ```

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

## Code Design and quality

- [index.ts](backend/src/index.ts): This file is responsible for bootstrapping the backend of our application. Meaning, it starts and configures the Apollo GraphQL server and connects it to MongoDB.
- [schema.ts](backend/src/schema.ts): : This file defines the GraphQL schema for the Tunesday backend. It describes the data structure (types like Song, Playlist, and MonthlyStats) and the operations (queries and mutations) that clients can perform. In short, it acts as the contract between the frontend and backend, specifying exactly what data can be requested or modified and how it’s organized in the GraphQL API.
- [resolvers.ts](backend/src/resolvers.ts) This file defines all the GraphQL resolvers that connect the Apollo Server to the MongoDB database, handling how data is fetched, filtered, created, and updated for songs, playlists, and user statistics. It includes query and mutation logic for core features like browsing songs, managing playlists, tracking plays, and generating analytics for the Tunesday music platform.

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
   ```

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

## Code Design and quality

### Backend

For Tunesday, our React + TypeScript music platform, we chose to build our backend using MongoDB combined with GraphQL and Apollo Client. This decision was driven by our need for flexibility, performance, and ease of integration with our frontend

For Tunesday, our React + TypeScript music platform, we chose to build our backend using MongoDB combined with GraphQL and Apollo Client. This decision was driven by our need for flexibility, performance, and ease of integration with our frontend

We chose MongoDB because of its document-based and schema-flexible nature, which fits well with the dynamic and relational structure of our data such as songs and playlists. The ability to store nested objects and arrays directly (for example playlists containing song objects) made data modeling both intuitive and efficient. Additionally, MongoDB’s scalability and cloud hosting options (like Atlas) made it a practical choice for future expansion. Since Tunesday’s frontend displays complex, interconnected data, for example user playlists with nested songs and artist details, GraphQL allows the client to request exactly the data it needs in a single query. This reduces overfetching and simplifies communication between the frontend and backend.

On the frontend, we used Apollo Client to handle GraphQL queries and state management. Apollo integrates seamlessly with React and TypeScript, providing a strongly-typed API layer and simplifying data synchronization between the UI and the backend. Features like caching and automatic updates made the user experience smoother and more responsive, especially when favoriting songs, creating playlists, or filtering content.

### Design

In the beginning for the development, our group made a Figma with all pages and components, and their following design. This made the development process easier, as we all agreed on how the design should be early on.

In the beginning for the development, our group made a Figma with all pages and components, and their following design. This made the development process easier, as we all agreed on how the design should be early on.

Link to figma: https://www.figma.com/design/DvdEKPGsG9D9JsZiWsZ2Lf/Musikk?node-id=0-1&t=rJ3ZNWXPVEpSJYhr-1

We landed on a dark and neon design because we think it matches the feel of the music world. We landed on a dark background with a neon pink color and a neon orange color on the details.The dark background lowers perceived flicker for users with photosensitivity, and keeps GPU work low on battery-powered devices. The titles and text is a warm-white color, with darker versions on less important text like the songs artist. In this way, the most important text and headers like song titles and page-titles are the most visible, while lesser important data like song-artist are more in the background.

### Components

Our projects arcitechture is based on resuable components. We therefore tried to make simple and basic components that could easily be used several places in the project. Our most reused component is the MainButton.tsx component, which is a flexible circular icon button that can be customized with different sizes (xs, sm, md, lg), visual variants (outline, solid, outlineFill, plain), color tones (pink, orange, cream), and custom icons. It also accepts standard button props like onClick and disabled, making it easy to create consistent, accessible buttons throughout the application. In this way, we do not need to make a new button component for all the different buttons we have in our project, because they all import this basic button.
### Components

Our projects arcitechture is based on resuable components. We therefore tried to make simple and basic components that could easily be used several places in the project. Our most reused component is the MainButton.tsx component, which is a flexible circular icon button that can be customized with different sizes (xs, sm, md, lg), visual variants (outline, solid, outlineFill, plain), color tones (pink, orange, cream), and custom icons. It also accepts standard button props like onClick and disabled, making it easy to create consistent, accessible buttons throughout the application. In this way, we do not need to make a new button component for all the different buttons we have in our project, because they all import this basic button.

#### Use of Context

#### Use of Context

In our project we use one context: SideBarContext. We know use of context can be demanding for the application, but we decided that since the sidebar is keeping a lot of state, it makes sense to use a context here.

## Sustainability and optimizaiton

## Sustainability and optimizaiton

While building our application, we have carefully designed our components and architecture to be both performance-optimized and sustainable for long-term maintenance. Key strategies include:

1. **Memoization**
   We use the `useMemo` hook to save values that are unnecessary to recalculate on every render. For example, in the `SongCard`component, formatting the song duration and calculating the font size based on the title length are memoized. This ensures that these computations only run when the relevant data (duration or title) changes, reducing unnecessary work for React.

2. **Reuse of components**
   In our project we used an achitecture based on reusable components that we use throughout the entire project. `SongCard.tsx` and ?`ResponsiveLayout.tsx` are examples of these reusable components. We also developed our own types such as `Song.ts` and `Playlist.ts`so we don't have to create a new type for each file with the details.

   Our most reused component is the `MainButton.tsx`component as described underneath #Components. Without this reusable component, we would have need up to 8 more components for each button used in our project. A reusable component also makes it easier to maintain as bug fixes and improvements only need to happen in one place. So for future developers it is a lot easier to maintain 1 button file instead of potentially 20+ separate button files, it can therefore reduce a lot of potential code.

1. **Memoization**
   We use the `useMemo` hook to save values that are unnecessary to recalculate on every render. For example, in the `SongCard`component, formatting the song duration and calculating the font size based on the title length are memoized. This ensures that these computations only run when the relevant data (duration or title) changes, reducing unnecessary work for React.

2. **Reuse of components**
   In our project we used an achitecture based on reusable components that we use throughout the entire project. `SongCard.tsx` and ?`ResponsiveLayout.tsx` are examples of these reusable components. We also developed our own types such as `Song.ts` and `Playlist.ts`so we don't have to create a new type for each file with the details.

   Our most reused component is the `MainButton.tsx`component as described underneath #Components. Without this reusable component, we would have need up to 8 more components for each button used in our project. A reusable component also makes it easier to maintain as bug fixes and improvements only need to happen in one place. So for future developers it is a lot easier to maintain 1 button file instead of potentially 20+ separate button files, it can therefore reduce a lot of potential code.

   These reusable components leads to minimal re-renders, they only compute the necessary classes based on props and they reduce the amount of CSS needed, for example all button styles are already defined once in the component and not scattered across files.

3. **Caching**
   We also use caching with Apollo Client to avoid redundant requests.
   These reusable components leads to minimal re-renders, they only compute the necessary classes based on props and they reduce the amount of CSS needed, for example all button styles are already defined once in the component and not scattered across files.

3. **Caching**
   We also use caching with Apollo Client to avoid redundant requests.

4. **True Lazy Loading**
   Before we implemented lazy loading in our project, we used progressive disclosure where all the songs on the homepage and searchresults where loaded upfront, but hidden via CSS. Now, the True Lazy loading is using Apollo Clients `fetchMore`. This leads to around 60% reduction in initial data transfer and memory usage, because on the homepage, it doesnt fetch all songs in the database immediatly, but only fetches more when the user wishes for that. This is the same with the `Searchresultspage`

   We also implemented Lazy Loading in the frontend by using `loading = "lazy"`for album covers. This cuts initial bandwidth usage and improves perceived performance.

5. **Design**
   Our frontend features a dark color scheme with minimal motion. This lowers perceived flicker for users with photosensitivity and keeps GPU work low on battery-powered devices. Avoiding flashy animations also means the browser redraws fewer pixels per frame, saving energy over time. Therefore, we decided to not implement more `responsive animations` when clickin the buttons, even though we got feedback on that.
4. **True Lazy Loading**
   Before we implemented lazy loading in our project, we used progressive disclosure where all the songs on the homepage and searchresults where loaded upfront, but hidden via CSS. Now, the True Lazy loading is using Apollo Clients `fetchMore`. This leads to around 60% reduction in initial data transfer and memory usage, because on the homepage, it doesnt fetch all songs in the database immediatly, but only fetches more when the user wishes for that. This is the same with the `Searchresultspage`

   We also implemented Lazy Loading in the frontend by using `loading = "lazy"`for album covers. This cuts initial bandwidth usage and improves perceived performance.

5. **Design**
   Our frontend features a dark color scheme with minimal motion. This lowers perceived flicker for users with photosensitivity and keeps GPU work low on battery-powered devices. Avoiding flashy animations also means the browser redraws fewer pixels per frame, saving energy over time. Therefore, we decided to not implement more `responsive animations` when clickin the buttons, even though we got feedback on that.

## Web accessibility

To make sure our application has a universal design so most people can use it, we made sure all our buttons have aria-label for screen readers. We added titles to all of the buttons, so that a label with an explanation of what the button does appears when the user hovers over the button. Since all buttons use the `MainButton.tsx` component, they also have a built-in focus state because `focus-visible:ring-2` is applied to all instances. We also made it easy to use our features by ensuring the keyboard could be used instead of the mouse. By using TAB and the ARROW-buttons, the user can navigate through all of the app's funtionality by keyboard. The user can use the ARROWS to navigate both sideways and vertically between the songs on the main page. When a song is in focus, it is also possible to press ENTER, and the song card will open. From there, you can use TAB to navigate within the song card. By using TAB and ENTER, you can add songs to Favourites and to your playlists. To return to the main page from the song card, you can click ESCAPE. In the search field can use ENTER to search and ESCAPE to close it.

Another thing we did was making sure the text is readable. We changed the font of the most important data like song title and the top 3 most listened to artists, to Sans to make it easier to read for people with for example dyslexia (https://www.dyslexiauk.co.uk/the-font-of-all-knowledge/). We ensured that the colors are at a colour that provides a good contrast to the text, so it's readable for our users. We also made sure the most important titles are bigger, like the song-category, titles and headers. 

## Limitations

This web application includes an example implementation for handling audio download URLs, but the example links are intentionally non-functional. This is because externally hosted audio files cannot always be guaranteed to be safe  or secure to download. Including real audio sources in the repository could expose users to licensing issues or potential security risks. The implementation works as intended and demonstrates the expected functionality, but due to these restrictions the example URLs cannot play any audio.

## Git-use and evelopment process

We decided early in the development process on some rules about how issues and commits should be. We started making a template for issues:


- Category:short summary of the issue
- For example: Feature:add-favourite-button

Our template for commits were pretty much the same, only with an added field for where in the code the changes are and a longer description of the changes made:

Our template for commits were pretty much the same, only with an added field for where in the code the changes are and a longer description of the changes made:

- Category(where in code):description
- For example: Fix(ui):Changed the font from Impact to Sans on the song titles for accessibility

We later on figured that the issues template containing a category was not necessary, because often the changes are being made several places in the code. We agreed early on that code review is one of the most important things for our project, and that no pull request should be merged before another teammate reviews the code. This resulted in a very good reviewing process, and a lot of merge conflicts, bugs and mistakes were avoided.
We later on figured that the issues template containing a category was not necessary, because often the changes are being made several places in the code. We agreed early on that code review is one of the most important things for our project, and that no pull request should be merged before another teammate reviews the code. This resulted in a very good reviewing process, and a lot of merge conflicts, bugs and mistakes were avoided.

Another factor resulting in a good and effective development process are the way we decided on and used issues. After every release, we decided which issues we needed to focus on for the next release, aswell as who should be working on them, how to solve the problem and how we wanted it to look. This worked well, because now everyone was up to date about where we where in the development process and what needed to be done.
Another factor resulting in a good and effective development process are the way we decided on and used issues. After every release, we decided which issues we needed to focus on for the next release, aswell as who should be working on them, how to solve the problem and how we wanted it to look. This worked well, because now everyone was up to date about where we where in the development process and what needed to be done.

## Use of AI

We utilized AI-based tools, including Claude Sonnet 4 and ChatGPT, to enhance our efficiency and accuracy while implementing complex features. AI assistance was particularly beneficial during the initial stages of the project for exploring recommended approaches. For more information about how we have used AI in the development of this project, please see the [AI tools](docs/ai_tools.md) documentation.
We utilized AI-based tools, including Claude Sonnet 4 and ChatGPT, to enhance our efficiency and accuracy while implementing complex features. AI assistance was particularly beneficial during the initial stages of the project for exploring recommended approaches. For more information about how we have used AI in the development of this project, please see the [AI tools](docs/ai_tools.md) documentation.
