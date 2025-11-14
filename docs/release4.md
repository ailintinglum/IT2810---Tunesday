# Project 2 - Tunesday, a music platform

## Release 4

For release 4, we enhanced the tests for frontend components, contexts, hooks, pages and types to ensure proper testing of all parts of the project. We have also updated the responsive layout and accessibility so it is up to code with the [WCAG 2.0](https://www.w3.org/TR/WCAG20/) principles.

### Key features and updates

- **Tests**: We have implemented tests for the frontend [components](../frontend/tests/components), [contexts](../frontend/tests/contexts/), [hooks](../frontend/tests/hooks/), [pages](../frontend/tests/hooks/) and [types](../frontend/tests/types/).
- **Accessibility**: We have edited the font and font-size for most text to ensure it is readable for most users. To make the text readable for all users, we changed some of the text colors that were low in contrast to lighter colors, so they are easier to read. We have also decreased the amount of div's used, and now rather use semantic elements, to ensure the app is more accessible for screenreaders and keyboard navigation.
- **Responsive design**: We have fixed the design for tablets and phones to both be more accessible and cohesive with the desktop application.
- **Lazy loading**: We added incremental fetching (`Load more` buttons) to long song lists to cut down on unnecessary database requests and keep the UI responsive.

### User stories

- As a screen‑reader user, I want every interactive element to expose clear aria labels and visible focus states, so that I can navigate the app non-visually and always understand what action each control performs.
- As a keyboard-only user, I want every interactive surface to be reachable via the keybord with a clearly visible focus indicator, so I can operate the entire app without needing a mouse.
- As a user, I want to be able to use the app on both desktops, tablets and phones.
- As a user browsing long song lists, I want results to load in smaller chunks with a 'Load more' button, so the page stays fast and responsive even when I scroll through hundreds of items.
- (HVIS TID): As a user, I want to be able to log in so I can save personal playlists and favorites.

## Release 4 Project Structure

The main structure is the same as in release 3, a `frontend` folder with the core functionality and a `backend` folder with the necessary files for running the database and connecting it to the website. To run the project, follow the [Running the project](../README.md#how-to-run-the-project) guide in the root readme.

### Development process

During the initial release‑planning workshop for Release 4 we reviewed the peer feedback from Release 3, identified gaps, and agreed to focus this sprint on performance, accessibility and maintainability rather than implementing new features. We refined the backlog in GitHub Projects, broke the feedback items into actionable tasks, and distributed ownership across the team before any implementation began.

Our workflow still revolves around GitHub Projects with issues, milestones and a Kanban board, but we tightened the process for this release: issues now carry clearer labels, checklists for sub‑tasks, and an explicit assignee responsible for delivery. Every completed issue goes through a pull request that must be reviewed by another team member, ensuring code quality and shared ownership.
