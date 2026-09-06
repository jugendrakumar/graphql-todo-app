const express = require("express");
const { createHandler } = require("graphql-http/lib/use/express");
const { buildSchema } = require("graphql");

const app = express();
app.use(express.json());

const todos = [
  { id: "1", text: "Learn GraphQL", completed: false },
  { id: "2", text: "Build a todo app", completed: true },
];

const schema = buildSchema(`
  type Todo {
    id: ID!
    text: String!
    completed: Boolean!
  }

  type Query {
    hello: String
    todos: [Todo!]!
  }

  type Mutation {
    addTodo(text: String!): Todo!
    toggleTodo(id: ID!): Todo!
  }
`);

const root = {
  hello: () => "Hello GraphQL!",
  todos: () => todos,
  addTodo: ({ text }) => {
    const todo = {
      id: String(todos.length + 1),
      text,
      completed: false,
    };

    todos.push(todo);
    return todo;
  },
  toggleTodo: ({ id }) => {
    const todo = todos.find((item) => item.id === id);

    if (!todo) {
      throw new Error(`Todo with id "${id}" not found`);
    }

    todo.completed = !todo.completed;
    return todo;
  },
};

app.all(
  "/graphql",
  createHandler({
    schema,
    rootValue: root,
  })
);

app.use(express.static("public"));

const port = 4000;
app.listen(port, () => {
  console.log(`GraphQL server running on http://localhost:${port}`);
});