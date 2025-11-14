# Project 2 - Tunesday, a music platform

## Release 3

For release 3, we added the feature of listening to songs in the users playlists. It is also possible to shuffle the songs. For this release, we also worked on responsive layout and the website is now working on smallers screens. On mobile phones, the sidebar will turn into a navbar with the icons for playlists, favorites and home. When clicked on one of these, it will take you to a customized page for phones.

In this release, we also focused a lot on sustanability.

### Key Features

- **Listning to songs** The feature of listening to songs is now available.
- **Filtering and sorting searchresults** The user can now search for a song, artist or genre, and then filter the results based on artists and genre. They can also sort the results alphabetically or after the best match.
- **Responsive layout** The website is now looking good on smaller screens, with a indicidually design navbar for phones.
- **Favorites** The user can now like songs and see their likes songs.
- **Statistics** The user can now see their own stats over their favoruite song, most listened to artists and how much they have listened to music on Tunesday.
- **Sustainablity** We have implemented a lot more of optimized and sustainable code. We have used a lot of useMemo and useCallback to make sure the website does not render functions and calculations more than it needs to. We have also implemented more types like `Playlist.ts`to make sure the same code is not duplicated over and over.
-**tests** We have started implementing tests for backend and frontend. These are located in the [Backend test folder](../backend/tests) and [Frontend test folder](../frontend/tests/).

### User stories

For release 3, we have continued implementing the user stories from release 2 in addition to adding some new user stories:

- As a user I want to press the play button so the songs start playing, so I can listen to any song in the app
- As a user I want to be able to sort and filter the results I recieve when searching for songs.
- As a user I want the app to adjust to the size of my screen, so I can get a nice user interface whether I use the app on my laptop or my phone
- As a user I want to press the shuffle button, so I can change the order of the songs in my playlists to random
- As a user I want to be able to favorite songs and see all my favorited songs.
- As a user I want to see some listening statistics, so I can get an overview of my listening
- As a developer I want to make the application effective, optimal and sustainable.
- As a developer I want to be able to test the application, both frontend and backend, to make sure everything works as it should.

## Release 3 Project Structure

The main structure is the same as in release 2, a `frontend`folder with the core functionality and a `backend`folder with the necessary files for running the database and connecting it to the website. The only difference for this release is that we removed the package.json file in the root, and made frontend and backend two separate projects that needs to be started with `npm run dev`seperatley.

## For Further Releases

The functionality we wanted for this website is now done. For further releases we want to focus on good test coverage, more optimalized and sustainable code aswell as documentation and accessibility.

## Development process

During the initial group meeting for Project 2 - Release 3, we brainstormed and discussed what features we wanted to prioritize being new and more advances logic for filtering and sorting the searchresults. We also wanted to focus on accessibility and favourites.

To structure our workflow, we continued using our GitHub project with todos, issues, and milestones based on the features we aimed to implement. Tasks were divided among group members to facilitate parallel development. Reviewing each others code was still a crucial measure which ensured the quality and effectiveness of our development process.
