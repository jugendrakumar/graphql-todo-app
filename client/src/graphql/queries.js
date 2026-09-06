import { gql } from '@apollo/client';

export const GET_TODOS = gql`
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
`;

export const GET_TODO = gql`
  query GetTodo($id: ID!) {
    todo(id: $id) {
      id
      title
      description
      status
      createdAt
      updatedAt
    }
  }
`;
