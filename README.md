# GraphQL Todo Full-Stack App

A full-stack todo application built with React, Apollo Client, GraphQL, Node.js, Express, Apollo Server, and MySQL.

## Overview

This project demonstrates the full data flow of a modern web application:

React
  ↓
Apollo Client
  ↓
GraphQL
  ↓
Apollo Server
  ↓
Resolvers
  ↓
MySQL
  ↓
Response
  ↓
React UI

## Technology Stack

- React
- JavaScript
- HTML5
- CSS3
- Apollo Client
- Node.js
- Express.js
- GraphQL
- Apollo Server
- MySQL
- Docker

## Architecture

The app follows a layered architecture:

- Frontend: React + Apollo Client
- API layer: GraphQL with Apollo Server
- Business logic: GraphQL resolvers
- Data layer: MySQL via mysql2/promise
- Database: Dockerized MySQL instance

## Folder Structure

```text
graphql-todo/
├── client/
│   ├── src/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── database/
│   └── schema.sql
├── server/
│   ├── src/
│   ├── .env
│   ├── .env.example
│   └── package.json
├── README.md
├── package.json
└── .gitignore
```

## Docker / MySQL Configuration

The backend requires a MySQL database. You can run MySQL locally or with Docker, but
the container itself is not part of this repository. Configure the connection through
`server/.env` using the ignored local environment file.

## Database Configuration

The MySQL database is created and managed separately from the app code. The app stores all todo data in the `todo_project.todos` table. Create the database before running the schema:

```sql
CREATE DATABASE IF NOT EXISTS todo_project;
```

You can use an existing local MySQL installation or start MySQL with Docker. The repository does not include a database container, volume, password, or container ID.

## Environment Variables

### Backend

`server/.env`

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=todo_project
PORT=4000
GRAPHQL_PATH=/graphql
```

### Frontend

`client/.env`

```env
VITE_GRAPHQL_URL=http://localhost:4000/graphql
```

## Initialize the Database

After creating `todo_project`, run the SQL in `database/schema.sql` against that database. For example, with the MySQL command-line client:

```bash
mysql -h localhost -P 3306 -u your_mysql_user -p todo_project < database/schema.sql
```

The schema creates the `todos` table:

```sql
CREATE TABLE IF NOT EXISTS todos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  status ENUM('pending', 'completed') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_todos_status (status),
  KEY idx_todos_title (title),
  KEY idx_todos_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## Start the Backend

From the repository root, install dependencies and start the API on port `4000`:

```bash
cd server
npm install
npm run dev
```

or:

```bash
cd server
npm start
```

## Start the Frontend

In a second terminal, install dependencies and start the Vite development server on port `5173`:

```bash
cd client
npm install
npm run dev
```

Then open the Vite local URL from the terminal, usually:

`http://localhost:5173`

The frontend reads `VITE_GRAPHQL_URL` from `client/.env`. The default value points to `http://localhost:4000/graphql`. If you change the backend port or GraphQL path, update this frontend value to match.

The backend health check is available at `http://localhost:4000/health`.

## GraphQL Endpoint

The backend exposes GraphQL at:

`http://localhost:4000/graphql`

## GraphQL Queries

```graphql
query GetTodos {
  todos {
    id
    title
    description
    status
    createdAt
    updatedAt
  }
}

query GetTodo($id: ID!) {
  todo(id: $id) {
    id
    title
    description
    status
  }
}
```

## GraphQL Mutations

```graphql
mutation CreateTodo {
  createTodo(input: { title: "Write README", description: "Document the app" }) {
    id
    title
    description
    status
  }
}

mutation UpdateTodo($id: ID!) {
  updateTodo(id: $id, input: { title: "Updated title", status: COMPLETED }) {
    id
    title
    description
    status
  }
}

mutation ToggleTodoStatus($id: ID!) {
  toggleTodoStatus(id: $id) {
    id
    title
    status
  }
}

mutation DeleteTodo($id: ID!) {
  deleteTodo(id: $id)
}
```

## CRUD Flow

1. React form submits data through Apollo Client
2. Apollo sends a GraphQL mutation to the backend
3. Apollo Server resolves the request via GraphQL resolvers
4. Resolvers call the MySQL model layer
5. MySQL updates or reads the `todos` table
6. Results are returned back through GraphQL to the React UI

## Troubleshooting

### MySQL connection fails

- Verify Docker is running
- Verify the MySQL container is listening on port 3306
- Check the credentials in `server/.env`
- Confirm the database `todo_project` exists

### GraphQL endpoint not responding

- Confirm the backend is running on port 4000
- Check the server logs
- Make sure `node_modules` are installed

### Frontend cannot reach backend

- Confirm `VITE_GRAPHQL_URL` is set correctly
- Ensure the backend server is running
- Check browser devtools network errors

### SQL table missing

Run the schema script in `database/schema.sql` against the `todo_project` database.
