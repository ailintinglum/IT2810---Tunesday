# Project 2 - Tunesday, a music platform

## Release 2

For release 2, the repository contains a web application for displaying songs. Users can view songs from different genres and artists, view their playlists in the side bar and create new playlists. The users can search for songs, artists and albums in the search bar and add songs to their playlists. We have implemented a backend using MongoDB and Apollo Server to provide a GraphQL API for the app. 

### Key Features

- **Sidebar:** The playlists are displayed in the side bar, which can be hidden or visible
- **Sorting:** The songs can be sorted by artist and genre
- **Add playlist:** The user can add new playlists to the sidebar
- **Adding songs to playlist:** The user can add a song to a playlist by clicking the `+` button on the song card
- **Search bar:** In the search bar the users are able to search for songs, artists and albums

### User stories

For release 2, we have continued implementing the user stories from release 1 in addition to adding some new user stories:

- As a user I want to add songs to my playlists, so I can create playlists for every mood
- As a user I want to create a playlist and add songs to it, so I can easily find songs I like and group them together
- As a user I want to be able to search for songs, albums and artists, so I can discover new music without looking through the whole dataset
- As a developer I want to connect our app to a database with multiple songs, so our app can be more user friendly

## Release 2 Project Structure

The backend functionality is implemented in the `backend` folder, which contains the files necessary for running the database and connecting it to the app.

The core functionlity is implemented in the `src` folder, which contains the following structure:

- **apollo:** The client and queries for connecting the database to the app and fetching/adding data.
- **components:** Core logic and styling for the different components displayed on the homepage.  
- **contexts:** React Context Providers for managing global application state.
- **hooks:** Reusable code that handles the communication with the GraphQL backend. Handles data fetching, UI states and grouping the songs together by artist or genre.
- **pages:** Contains the different pages except the main page in our app.

In the parent folder, we have files connecting main functionality to a main webpage which is run from the `main.tsx`.

- [App.tsx](src/App.tsx) combines the different components onto the main webpage
- [App.css](src/App.css) styling for `App.tsx`
- [main.tsx](src/main.tsx) runs the app
- [index.css](src/index.css) styling for `main.tsx`

## For Further Releases

The user stories we want to focus on for further releases:

- As a user I want to see some listening statistics, so I can get an overview of my listening
- As a user I want to be able to add my own images as playlist covers, so I can customize them the way I want to
- As a user I want the app to adjust to the size of my screen, so I can get a nice user interface whether I use the app on my laptop or my phone
- As a user I want to press the play button so the songs start playing, so I can listen to any song in the app
- As a user I want to press the shuffle button, so I can change the order of the songs in my playlists to random

## Development process

During the initial group meeting for Project 2 - Release 2, we brainstormed and discussed which technologies we wanted to utilize to connect the frontend of Tunesday to the database and backend, following the requirements as well as choosing a stack that fits our app. In this release we focused on connecting the backend and database to the frontend we buildt in the previous release. 

To structure our workflow, we continued using our GitHub project with todos, issues, and milestones based on the features we aimed to implement. Tasks were divided among group members to facilitate parallel development. Reviewing each others code was a crucial measure which ensured the quality and effectiveness of our development process.
