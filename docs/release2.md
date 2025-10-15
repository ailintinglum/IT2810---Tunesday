# Project 2 - Tunesday, a music platform

## Release 2

For release 2, the repository contains a web application for displaying songs. Users can view songs from different genres and artists, view their playlists in the side bar and create new playlists. We have implemented a backeend with MongoDB, MoonGoose and Apollo ...

### Key Features

- **Sidebar:** The playlists are displayed in the side bar, which can be hidden or visible
- **Sorting:** The songs can be sorted by artist and genre
- **Add playlist:** The user can add new playlists to the sidebar
- **Adding songs to playlist:** The user can add a song to a playlist by clicking the `+` button on the song card.
- **Search bar:** In the search bar the users will be able to search for songs

### User stories

For release 2, we have continued implementing the user stories from release 1 and added some new ones:

- As a user I want to add songs to my playlists, so I can create playlists for every mood
 create a playlist and add songs to it, so I can easily find songs I like and group them together
- As a user I want to be able to search for songs, so I can find songs without looking through the whole dataset
- As a developer I want to connect our app to a database with multiple songs, so our app can be more user friendly

## Release 2 Project Structure

The backend functionality is implemented in the `backend` folder, which contains the files necessary for running the database and connecting it to the app.

The core functionlity is implemented in the `src` folder, which contains the following structure:

- **apollo:** The client and queries for connecting the database to the app and fetching/ adding data.
- **components:** Core logic and styling for the different components displayed on the homepage.  
- **contexts:** React Context Providers for managing global application state
- **hooks:** 
- **pages:** Contains the different pages except the main page in our app.

In the parent folder, we have files connecting main functionality to a main webpage which is run from the `main.tsx`

- [App.tsx](src/App.tsx) combines the different components onto the main webpage
- [App.css](src/App.css) styling for `App.tsx`
- [main.tsx](src/main.tsx) runs the app
- [index.css](src/index.css) styling for `main.tsx`

## For Further Releases

The user stories we want to focus on for further releases:

- As a user I want to see some listening statistics, so I can get an overview of my listening
- As a user I want to search for songs so I easily can navigate through the apps music
- As a user I want to be able to add my own images as playlist covers

## Development process

During our initial group meeting for Project 2, we brainstormed project ideas and decided to create a music platform. Later we discussed the desired features and layout for the webpage. In this release we focused on the frontend of the application.

To structure our workflow, we set up a GitHub project with todos, issues, and milestones based on the features we aimed to implement. Tasks were divided among group members to facilitate parallel development.

We utilized Figma to plan the frontend, and used that as a guide for the development of the page.'
