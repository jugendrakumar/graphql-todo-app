# GraphQL Todo Project Roadmap

This document explains the manually authored files in this project, the responsibility of each file and logical code block, the application data flow, setup steps, and recommended future work.

## 1. Application Overview

The active application uses this flow:

```text
React UI
  -> Apollo Client
  -> GraphQL API
  -> Apollo Server and Express
  -> GraphQL resolvers
  -> MySQL model layer
  -> MySQL todos table
```

The application supports:

- Creating todos
- Listing todos
- Searching by title or description
- Filtering by pending or completed status
- Editing todos
- Deleting todos
- Toggling todo status
- Showing total, pending, and completed counts
- Showing a maximum of 12 todos per page
- Showing pagination controls above and below the todo grid
- Checking API and database health

## 2. Active And Legacy Implementations

### Active implementation

The active implementation is under `client/` and `server/src/`.

It uses React, Apollo Client, Express, Apollo Server, MySQL, and environment variables from `server/.env`.

### Legacy implementation

The following root/public files are an older in-memory GraphQL example:

- `server.js`
- `public/index.html`
- `test.js`

The legacy example uses `text`, `completed`, `addTodo`, and `toggleTodo`, while the active application uses `title`, `description`, `status`, `createTodo`, and `toggleTodoStatus`. The legacy test therefore does not validate the active MySQL application.

## 3. Directory Map

```text
graphql-todo/
|-- package.json
|-- README.md
|-- project_roadmap.md
|-- .gitignore
|-- database/
|   `-- schema.sql
|-- server/
|   |-- package.json
|   |-- .env
|   |-- .env.example
|   `-- src/
|       |-- index.js
|       |-- config/database.js
|       |-- graphql/typeDefs.js
|       |-- graphql/resolvers.js
|       `-- models/todoModel.js
|-- client/
|   |-- package.json
|   |-- .env
|   |-- .env.example
|   |-- index.html
|   |-- vite.config.js
|   `-- src/
|       |-- main.jsx
|       |-- App.jsx
|       |-- styles.css
|       `-- graphql/
|           |-- queries.js
|           `-- mutations.js
|-- public/index.html
|-- server.js
`-- test.js
```

Generated content is not described line by line because it is not manually authored application logic:

- `node_modules/` contains installed packages.
- `package-lock.json` files record resolved dependency versions.
- `client/dist/` contains generated production assets.

## 4. Root Files

### `package.json`

This file defines root-level commands and the shared `concurrently` development dependency.

- `name` identifies the project.
- `private: true` prevents accidental npm publication.
- `version` records the application version.
- `dev:server` starts the server package in watch mode.
- `dev:client` starts the Vite frontend.
- `dev` starts both services together.
- `build` creates the frontend production bundle.
- `start:server` starts the backend once.
- `start:client` previews the built frontend.
- `test` runs the legacy root test file.

Commands:

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run build
npm.cmd run test
```

Use `npm.cmd` in PowerShell when the execution policy blocks `npm.ps1`.

### `README.md`

The README provides setup and operational information: the technology stack, folder structure, database assumptions, environment variables, startup commands, GraphQL examples, and troubleshooting.

### `.gitignore`

This excludes installed dependencies, local `.env` files, generated frontend output, and operating-system metadata from version control.

### `project_roadmap.md`

This is the learning and maintenance guide for the whole project. It explains what each authored file does and gives the recommended order for understanding, running, testing, and extending the application.

### `database/schema.sql`

This file defines the MySQL structure.

- `CREATE TABLE IF NOT EXISTS todos` makes database setup repeatable.
- `id INT UNSIGNED NOT NULL AUTO_INCREMENT` creates a positive generated ID.
- `title VARCHAR(255) NOT NULL` stores the required title.
- `description TEXT NULL` stores optional details.
- `status ENUM('pending', 'completed')` restricts status values.
- `DEFAULT 'pending'` gives new records their initial state.
- `created_at` records creation time automatically.
- `updated_at` changes automatically whenever the row is updated.
- `PRIMARY KEY (id)` uniquely identifies each todo.
- The status, title, and creation-time indexes improve common filtering and ordering operations.
- InnoDB provides transactional storage.
- `utf8mb4` supports modern Unicode text.

## 5. Backend Roadmap

### `server/package.json`

This declares the backend as an ES module package and defines `dev`, `start`, and `test` commands.

Its dependencies provide:

- Apollo Server for GraphQL execution
- Express integration for HTTP routing
- CORS support for the separate frontend origin
- dotenv for environment loading
- GraphQL runtime support
- mysql2 for promise-based MySQL access

### `server/.env.example`

This safe template documents the backend settings:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_NAME=todo_project
PORT=4000
GRAPHQL_PATH=/graphql
```

The real values belong in `server/.env`, which is ignored by Git.

### `server/src/config/database.js`

This module owns database connectivity.

- Imports `mysql2/promise` for promise-based queries.
- Imports dotenv and loads environment variables.
- Creates a reusable MySQL connection pool.
- Reads host, port, username, password, and database from the environment.
- Converts the port from text to a number.
- Limits simultaneous connections to 10.
- Uses `utf8mb4` to match the database schema.
- Exports the pool for models and health checks.

### `server/src/index.js`

This is the active backend entry point.

- Imports Express, CORS, Apollo Server, the Express Apollo integration, dotenv, schema definitions, resolvers, and the database pool.
- Loads `.env` values.
- Creates the Express application.
- Selects port 4000 by default and `/graphql` by default.
- Enables CORS so the Vite frontend can call the API.
- Enables JSON request parsing.
- Creates Apollo Server with the GraphQL schema and resolvers.
- Starts Apollo before mounting its middleware.
- Mounts the GraphQL endpoint.
- Defines `/health`, which runs `SELECT 1` to verify MySQL connectivity.
- Starts listening and prints the API URL.

### `server/src/graphql/typeDefs.js`

This is the public GraphQL contract.

- `Todo` describes the fields returned to clients.
- `TodoStatus` permits only `PENDING` and `COMPLETED` at the GraphQL layer.
- `CreateTodoInput` defines title and optional description for creation.
- `UpdateTodoInput` makes title, description, and status optional for partial updates.
- `todos(status, search)` lists filtered records.
- `todo(id)` retrieves one record.
- `createTodo` inserts a record.
- `updateTodo` changes selected fields.
- `deleteTodo` returns a Boolean result.
- `toggleTodoStatus` switches the status.

### `server/src/graphql/resolvers.js`

Resolvers connect GraphQL operations to the model layer.

- `parseId` validates that IDs are positive integers.
- The `todos` query passes status and search to the model.
- The `todo` query validates the ID, loads the row, and reports not found when appropriate.
- `createTodo` rejects missing or whitespace-only titles.
- `updateTodo` verifies the target exists, validates a supplied title, and builds a partial update object.
- `deleteTodo` verifies the target before deleting it.
- `toggleTodoStatus` validates the ID and delegates status switching.
- `try/catch` blocks add readable operation-specific error messages.

### `server/src/models/todoModel.js`

This is the SQL/data-access layer.

- `normalizeTodo` converts MySQL column names to the GraphQL shape.
- Database IDs are converted to strings for GraphQL `ID` values.
- Database lowercase statuses become GraphQL uppercase enum values.
- `getAllTodos` builds optional status and search filters.
- Search checks both title and description with `LIKE`.
- SQL values are passed as parameters rather than concatenated, reducing SQL injection risk.
- Results are ordered newest first.
- `getTodoById` loads one record or returns null.
- `createTodo` trims values, inserts a pending todo, and reloads the created record.
- `updateTodo` builds only the fields supplied by the caller.
- `deleteTodo` reports whether a row was affected.
- `toggleTodoStatus` reads the current status and writes the opposite status.
- The exported object makes these functions available to resolvers.

## 6. Frontend Roadmap

### `client/package.json`

This defines Vite commands and frontend dependencies.

- React and React DOM render the interface.
- Apollo Client sends GraphQL requests and manages cached results.
- GraphQL parses the client documents.
- Vite runs the development server and production build.
- The React Vite plugin transforms JSX.

### `client/.env.example`

```env
VITE_GRAPHQL_URL=http://localhost:4000/graphql
```

The `VITE_` prefix allows this value to be exposed to frontend code. The real local value belongs in `client/.env`.

### `client/index.html`

- Declares a standards-mode HTML document.
- Sets language, character encoding, and responsive viewport behavior.
- Sets the browser title and description.
- Provides `<div id="root">`, where React mounts.
- Loads `src/main.jsx` as a module.

### `client/vite.config.js`

- Loads Vite's configuration helper.
- Enables the React plugin.
- Sets the development frontend port to `5173`.
- Uses host `0.0.0.0` so the app can be reached through localhost or a network address.

### `client/src/main.jsx`

This bootstraps React and Apollo.

- Imports React and the browser root renderer.
- Imports Apollo Client, provider, and in-memory cache.
- Imports the main `App` component and global styles.
- Creates an Apollo client using `VITE_GRAPHQL_URL` or the local GraphQL fallback.
- Creates the React root from the HTML `root` element.
- Wraps `App` in `React.StrictMode` for development checks.
- Wraps `App` in `ApolloProvider` so child components can use queries and mutations.

### `client/src/App.jsx`

This file contains the main todo screen and interactions.

#### State and constants

- Imports `useMemo` and `useState` from React.
- Imports Apollo query and mutation hooks.
- Imports GraphQL documents.
- `initialForm` defines empty title and description values.
- `TODOS_PER_PAGE = 12` defines the maximum records displayed in one page.
- State stores filter, search text, page number, form values, edited todo, submission state, and feedback message.

#### Query and mutation behavior

- `useMemo` creates GraphQL variables from the selected filter and search text.
- `useQuery` loads matching todos.
- `cache-and-network` allows cached data while requesting current data.
- Create, update, delete, and toggle mutations refresh the list and display success/error messages.

#### Counts and pagination

- `data?.todos ?? []` safely provides an empty list before data arrives.
- `total`, `pending`, and `completed` calculate dashboard statistics.
- `pageCount` calculates the number of pages using 12 records per page.
- `page` clamps the current page if filtering or deletion reduces the page count.
- `visibleTodos` uses `slice` so no more than 12 cards render.
- Filter and search handlers reset the page to 1.
- The shared `Pagination` component is rendered both above and below the grid.
- Previous and Next buttons prevent navigation outside the valid page range.

#### User actions

- Form submission prevents a page reload and rejects blank titles.
- Create sends title and description to GraphQL.
- Edit validates and sends partial todo changes.
- Delete asks for confirmation before sending the mutation.
- Toggle switches between pending and completed.
- The modal uses controlled fields for title, description, and status.

#### Rendered UI

- Header displays the application title and subtitle.
- Statistics cards show totals.
- Add form creates new records.
- Filter buttons select all, pending, or completed records.
- Search filters title and description.
- Loading, error, and success messages communicate request state.
- Todo cards display title, status badge, description, creation date, and actions.
- The grid renders only the current page.
- Top and bottom pagination stay synchronized through the same state.

### `client/src/graphql/queries.js`

- Imports Apollo's `gql` tag.
- `GET_TODOS` requests the list with optional status and search variables.
- The selected fields match the data used by the UI.
- `GET_TODO` requests one todo by ID for future detail views or targeted refreshes.

### `client/src/graphql/mutations.js`

- `CREATE_TODO` defines the create input and returned fields.
- `UPDATE_TODO` defines an ID and update input.
- `DELETE_TODO` returns a Boolean.
- `TOGGLE_TODO_STATUS` returns the changed todo.
- Keeping documents separate makes API changes easier to locate.

### `client/src/styles.css`

The stylesheet controls layout, colors, typography, forms, cards, buttons, messages, pagination, modal behavior, and responsive behavior.

- `:root` defines base font, colors, line height, and rendering settings.
- `body` sets page dimensions and the background.
- `.app-shell` centers and constrains the application.
- Header and statistic rules create the dashboard structure.
- Shared card/panel rules provide borders, radius, background, and shadows.
- Form rules define labels, inputs, textarea, select, focus states, and spacing.
- Button classes distinguish primary, secondary, danger, and filter actions.
- Toolbar rules align filters and search.
- Message and status classes display feedback.
- `.todo-list` creates the responsive card grid.
- Todo card rules control title, badge, description, metadata, and action layout.
- `.pagination` centers the controls above and below the grid.
- Modal rules create the edit overlay.
- The media query changes the header, toolbar, and statistics layout on small screens.

## 7. Legacy Files

### `server.js`

This is a standalone in-memory Express/GraphQL server.

- Defines a fixed JavaScript array of todos.
- Builds a small schema with `text`, `completed`, `addTodo`, and `toggleTodo`.
- Does not use MySQL or the active Apollo server.
- Serves the `public` directory.

### `public/index.html`

This is a plain HTML GraphQL demo page.

- Provides a text area for a GraphQL query.
- Sends requests with `fetch` to `/graphql`.
- Provides an input for adding a legacy todo.
- Displays JSON responses.
- Its fields match `server.js`, not the active database-backed API.

### `test.js`

This starts `server.js`, sends legacy GraphQL requests, and asserts the old in-memory behavior. It should be replaced with tests for `server/src/index.js` if it is intended to validate the real application.

## 8. GraphQL Data Contract

```graphql
query GetTodos($status: TodoStatus, $search: String) {
  todos(status: $status, search: $search) {
    id
    title
    description
    status
    createdAt
    updatedAt
  }
}

mutation CreateTodo($input: CreateTodoInput!) {
  createTodo(input: $input) {
    id
    title
    description
    status
    createdAt
    updatedAt
  }
}

mutation UpdateTodo($id: ID!, $input: UpdateTodoInput!) {
  updateTodo(id: $id, input: $input) {
    id
    title
    description
    status
  }
}

mutation DeleteTodo($id: ID!) {
  deleteTodo(id: $id)
}

mutation ToggleTodoStatus($id: ID!) {
  toggleTodoStatus(id: $id) {
    id
    title
    status
  }
}
```

## 9. Request Lifecycle

### Loading todos

1. React mounts `App`.
2. Apollo runs `GET_TODOS`.
3. The browser sends a POST request to `/graphql`.
4. Apollo Server matches the query.
5. The resolver receives status and search values.
6. The model builds parameterized SQL.
7. MySQL returns rows.
8. The model normalizes rows for GraphQL.
9. Apollo returns data to React.
10. React calculates statistics and the 12-record page slice.
11. The grid and pagination controls render.

### Creating a todo

1. The user submits the form.
2. React validates the title.
3. Apollo sends `createTodo`.
4. The resolver validates again.
5. The model inserts a pending row.
6. The created row is loaded with its generated ID and timestamps.
7. React clears the form and refetches the list.

### Updating, deleting, or toggling

1. The user selects a card action.
2. React opens the edit modal or confirmation prompt when required.
3. Apollo sends the mutation.
4. The resolver validates the ID and target.
5. The model executes SQL.
6. React refetches the list.
7. Pagination clamps to a valid page after deletion.

## 10. Setup Roadmap

### Database setup

1. Start MySQL.
2. Create or select the `todo_project` database.
3. Run `database/schema.sql`.
4. Confirm that `todos` exists.
5. Copy `server/.env.example` to `server/.env`.
6. Set the database credentials.

### Install dependencies

```powershell
npm.cmd install
npm.cmd --prefix server install
npm.cmd --prefix client install
```

### Start the application

Run both services:

```powershell
npm.cmd run dev
```

Or run them separately:

```powershell
npm.cmd --prefix server run dev
npm.cmd --prefix client run dev
```

URLs:

- Frontend: `http://localhost:5173/`
- GraphQL API: `http://localhost:4000/graphql`
- Health check: `http://localhost:4000/health`

### Verify the application

1. Confirm `/health` reports a connected database.
2. Load the todo list.
3. Create a todo.
4. Search and filter todos.
5. Edit a todo.
6. Toggle its status.
7. Delete a todo.
8. Add more than 12 rows and test both pagination controls.
9. Delete the last row on a page and confirm the page remains valid.

## 11. Recommended Future Work

### Short term

- Replace the legacy `test.js` with tests for the active Apollo/MySQL backend.
- Add frontend tests for the 12-record pagination behavior.
- Add title length validation.
- Add a retry action for failed queries.

### Medium term

- Move pagination into GraphQL with `limit` and `offset` or cursor arguments.
- Return total-count and page metadata from the API.
- Add sorting.
- Add authentication and per-user ownership.
- Add structured logging.

### Long term

- Add database migrations.
- Add CI for build, lint, and tests.
- Add Docker configuration for reproducible setup.
- Add production monitoring.
- Deploy with secure environment variables.

## 12. Responsibility Boundaries

Keep these concerns separate as the project grows:

- UI and interaction: `client/src/App.jsx`
- Frontend styling: `client/src/styles.css`
- Frontend GraphQL documents: `client/src/graphql/`
- GraphQL contract: `server/src/graphql/typeDefs.js`
- GraphQL behavior: `server/src/graphql/resolvers.js`
- SQL/data access: `server/src/models/todoModel.js`
- Database connection: `server/src/config/database.js`
- HTTP startup/routes: `server/src/index.js`
- Database structure: `database/schema.sql`
- Local secrets: ignored `.env` files

This separation keeps changes localized and makes the application easier to test and maintain.
