# Project 2 - Tunesday, a music platform

## Final Release


### Changes from release 4:

- **Tests**: we have implemented E2E-testing, and user flows are fully covered as continuous test sequences. Critical functionality, for example search, pagination, and user data persistence, is tested thoroughly. The E2E tests are stable, run consistently, and do not produce crashes or intermittent failures. We have also added coverage for edge cases and verified that error handling and fallback on the UI behave correctly.
- **Accessibility**: across the project we improved accessibility by fixing font readability issues, correcting overflow on song lists, and ensuring long titles behave properly on both desktop and mobile. We refined error messages to be clearer and more user-friendly, fixed incorrect placements of feedback messages in mobile layout,. In addition, we improved responsive behavior on smaller screens, adjusted margins and spacing for better touch usability, and ensured scrolling and layout logic work reliably for all users.
- **Responsive design**: 

    ***New functions:***
    - A remove button inside the playlist bar now allows users to delete playlists directly from the sidebar or playlistpage. Also, inside the filter box, users can now clear all selected choices with a single action by using the clear button. 

    ***Added like/unliked functionality to FavoritesPage.tsx and search icon to SearchResultsPage.tsx:***
    - to make it more user-friendly, a user can now like/unlike a song in the favorites list without having to do this via the songcard. Also, instead of navigating to the homepage to make a new search, we implemented the search icon to the SearchResultsPage.tsx.

    ***Changed search results:***
    - When a user search for a song, they can only search for whole words. The results will show first best matches for the song title, then artist and lastly albums
- **Lazy loading and Scalability**: We expanded our dataset by adding many more songs to the database, allowing us to test how the platform performs with a much larger collection. During this work, we fixed issues in the lazy loading mechanism so that it now loads only new songs, preventing previously loaded items from being shown again and eliminating duplicates in long lists. We also refined how results are fetched and displayed to ensure smooth performance even as the dataset grows. These improvements make the system more robust, scalable, and better prepared to handle large numbers of songs without sacrificing responsiveness.


### Development process

During the final release, we reviewed the peer feedback from Release 4, identified gaps, and agreed to focus this sprint on performance, accessibility and maintainability rather than implementing new features. We refined the backlog in GitHub Projects, broke the feedback items into actionable tasks, and distributed ownership across the team before any implementation began.

Our workflow still revolves around GitHub Projects with issues, milestones and a Kanban board, but we tightened the process for this release: issues now carry clearer labels, checklists for sub‑tasks, and an explicit assignee responsible for delivery. Every completed issue goes through a pull request that must be reviewed by another team member, ensuring code quality and shared ownership.


