export const typeDefs = `
  type Todo {
    id: ID!
    title: String!
    description: String
    status: TodoStatus!
    createdAt: String!
    updatedAt: String!
  }

  enum TodoStatus {
    PENDING
    COMPLETED
  }

  input CreateTodoInput {
    title: String!
    description: String
  }

  input UpdateTodoInput {
    title: String
    description: String
    status: TodoStatus
  }

  type Query {
    todos(status: TodoStatus, search: String): [Todo!]!
    todo(id: ID!): Todo
  }

  type Mutation {
    createTodo(input: CreateTodoInput!): Todo!
    updateTodo(id: ID!, input: UpdateTodoInput!): Todo!
    deleteTodo(id: ID!): Boolean!
    toggleTodoStatus(id: ID!): Todo!
  }
`;
