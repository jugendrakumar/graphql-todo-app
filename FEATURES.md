# Features

## Todo Management

- Create todos with a required title and optional description
- View todos in a responsive dashboard
- Edit todo titles, descriptions, and status
- Delete todos with confirmation
- Toggle todos between pending and completed

## Discovery And Organization

- Search todos by title or description
- Filter by all, pending, or completed status
- View total, pending, and completed counts
- Paginate todo results, with up to 12 items per page

## Technical Features

- React frontend powered by Apollo Client
- GraphQL API served by Apollo Server and Express
- MySQL persistence through a promise-based model layer
- Input and ID validation in GraphQL resolvers
- Database health check at `/health`
- Local configuration through ignored `.env` files and committed `.env.example` templates

## Repository Scope

The active application is in `client/` and `server/src/`. The root `server.js`,
`public/index.html`, and `test.js` files are retained as a legacy in-memory GraphQL
example and are not used by the active React/MySQL application.