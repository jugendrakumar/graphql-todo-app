import todoModel from '../models/todoModel.js';

const parseId = (id) => {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error('Invalid todo ID.');
  }
  return numericId;
};

export const resolvers = {
  Query: {
    todos: async (_, { status, search }) => {
      try {
        return await todoModel.getAllTodos({ status, search });
      } catch (error) {
        throw new Error(`Unable to load todos: ${error.message}`);
      }
    },
    todo: async (_, { id }) => {
      try {
        const numericId = parseId(id);
        const todo = await todoModel.getTodoById(numericId);
        if (!todo) {
          throw new Error('Todo was not found.');
        }
        return todo;
      } catch (error) {
        if (error.message === 'Invalid todo ID.') {
          throw error;
        }
        throw new Error(`Unable to load todo: ${error.message}`);
      }
    },
  },

  Mutation: {
    createTodo: async (_, { input }) => {
      try {
        if (!input?.title || !input.title.trim()) {
          throw new Error('Todo title is required.');
        }

        const todo = await todoModel.createTodo({
          title: input.title,
          description: input.description,
        });

        if (!todo) {
          throw new Error('Unable to create todo.');
        }

        return todo;
      } catch (error) {
        throw new Error(error.message || 'Unable to create todo.');
      }
    },

    updateTodo: async (_, { id, input }) => {
      try {
        const numericId = parseId(id);
        const existingTodo = await todoModel.getTodoById(numericId);

        if (!existingTodo) {
          throw new Error('Todo was not found.');
        }

        if (input.title !== undefined && (!input.title || !input.title.trim())) {
          throw new Error('Todo title is required.');
        }

        const updates = {};
        if (input.title !== undefined) updates.title = input.title;
        if (input.description !== undefined) updates.description = input.description;
        if (input.status !== undefined) updates.status = input.status;

        const updatedTodo = await todoModel.updateTodo(numericId, updates);
        if (!updatedTodo) {
          throw new Error('Unable to update todo.');
        }

        return updatedTodo;
      } catch (error) {
        throw new Error(error.message || 'Unable to update todo.');
      }
    },

    deleteTodo: async (_, { id }) => {
      try {
        const numericId = parseId(id);
        const exists = await todoModel.getTodoById(numericId);

        if (!exists) {
          throw new Error('Todo was not found.');
        }

        return await todoModel.deleteTodo(numericId);
      } catch (error) {
        throw new Error(error.message || 'Unable to delete todo.');
      }
    },

    toggleTodoStatus: async (_, { id }) => {
      try {
        const numericId = parseId(id);
        const updatedTodo = await todoModel.toggleTodoStatus(numericId);

        if (!updatedTodo) {
          throw new Error('Todo was not found.');
        }

        return updatedTodo;
      } catch (error) {
        throw new Error(error.message || 'Unable to toggle todo status.');
      }
    },
  },
};
