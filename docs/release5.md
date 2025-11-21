# Project 2 - Tunesday, a music platform

## Release 5

For release 5, we have focused on implementing the final fixes and enhancements to already existing features in the application. We have also updated our test suite with more extensive tests for edge cases and error paths as well as end-to-end tests for vital frontend paths.

### Key features and updates

- **Tests**: We have implemented E2E-testing, and user flows are fully covered as continuous test sequences. Critical functionality, for example search, pagination, and user data persistence, is tested thoroughly. The E2E tests are stable, run consistently, and do not produce crashes or intermittent failures. We have also added coverage for edge cases and verified that error handling and fallback on the UI behave correctly.
- **Filtering**: We have updated the filtering section for search results to only show the five most relevant artists and genres unless the user explicitly asks to "view all". The user can also search for artists to filter by through a search field in the filter section.
- **Sorting**: We have updated the sorting of song tables to include "default" or "a-z". The buttons have also changed icon.
- **Searching**: We have organized the search results to be more relevant to the search query. Songs starting with the user input will now be prioritized in the search results list.
- **Accessibility**: Across the project we improved accessibility by fixing font readability issues, correcting overflow on song lists, and ensuring long titles behave properly on both desktop and mobile. We refined error messages to be clearer and more user-friendly, fixed incorrect placements of feedback messages in mobile layout. In addition, we improved responsive behavior on smaller screens, adjusted margins and spacing for better touch usability, and ensured scrolling and layout logic work reliably for all users.
- **Playlist handling**: Added a "delete playlist" and "delete song from playlist" function so the user can easily delete a playlist from the sidebar or a song from the playlist.
- **Favourites handling**: Added a "delete favourite" button on the favourites page so the user can easily delete a favourite through the favourites list.
- **Lazy loading and Scalability**: We expanded our dataset by adding many more songs to the database, allowing us to test how the platform performs with a much larger collection. During this work, we fixed issues in the lazy loading mechanism so that it now loads only new songs, preventing previously loaded items from being shown again and eliminating duplicates in long lists. We also refined how results are fetched and displayed to ensure smooth performance even as the dataset grows. These improvements make the system more robust, scalable, and better prepared to handle large numbers of songs without sacrificing responsiveness.

### Development process

During the final release, we reviewed the peer feedback from Release 4, identified gaps, and agreed to focus this sprint on performance, accessibility and maintainability rather than implementing new features. We refined the backlog in GitHub Projects, broke the feedback items into actionable tasks, and distributed ownership across the team before any implementation began.

Our workflow still revolves around GitHub Projects with issues, milestones and a Kanban board, but we tightened the process for this release: issues now carry clearer labels, checklists for sub‑tasks, and an explicit assignee responsible for delivery. Every completed issue goes through a pull request that must be reviewed by another team member, ensuring code quality and shared ownership.
