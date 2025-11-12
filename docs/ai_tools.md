# AI Tools Usage

This document summarizes when and how we used AI-assisted tooling throughout Project 2. The goal is to remain transparent about external help, document prompts and responses we relied on, and ensure we comply with the course requirements for academic integrity.

## Tools

- **ChatGPT - 4.1 and 4o**: Brainstorming UI copy, clarifying TypeScript/React patterns, and generating initial testing strategies
- **Claude.ai - Sonnet 4.0 and 4.5**: Reviewing architecture ideas, helping implement core logic in components and the connections between them, summarizing peer feedback, and drafting release notes

We occasionally compared answers between the two models when a concept was unclear, but we never copied code verbatim without review.

## Usage Guidelines

We agreed on the following team policy before using AI:

1. **Human ownership** - AI suggestions are treated as drafts. A team member must understand, adapt, and test any resulting code or text.
2. **No private data** - We avoid pasting secrets, API keys, or any identifiable user information into AI tools.

## Example Prompts

- *'Draft a concise accessibility-focused user story for Release 4 that targets screen-reader users.'*
- *'How should I implement a main button component that can be reused whenever I need a button?'*
- *'Can you help me implement tests for the frontend components using Vitest and snapshots? Ensure the tests rely on mock data, not data from the database.'*

## Areas Where We Have Used AI

### Testing

- To ensure proper and consistent testing with mock data and snapshots, we used ChatGPT and Claude Sonnet 4.0/4.5 through GitHub Copilot when implementing tests for both the frontend and backend.

### Database Setup

- When initially setting up the database, we relied on AI to help us choose the appropriate tech stack and configure it.

### Frontend Components

- To ensure the logic in the frontend components follows React best practices and works correctly, we used Claude Sonnet 4.0/4.5 through GitHub Copilot to generate ideas and review the code.

### Styling

- To implement the responsive layout and component placement in the application, we used ChatGPT Codex and Claude Sonnet 4.0/4.5 through GitHub Copilot.

### Documentation

- ChatGPT was helpful when writing documentation for the releases and the root README.
- GitHub Copilot was helpful when writing comments and inline documentation in the code files.

## Validation

Whenever AI influenced our implementation, the responsible developer:

1. Ran relevant unit and integration tests.
2. Reviewed AI-generated code to ensure it behaves as intended.
3. Requested a peer review to ensure the changes met our standards.

This process ensured that AI support accelerated ideation without compromising code quality or academic honesty.
