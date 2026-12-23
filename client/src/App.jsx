import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { GET_TODOS } from './graphql/queries.js';
import { CREATE_TODO, DELETE_TODO, TOGGLE_TODO_STATUS, UPDATE_TODO } from './graphql/mutations.js';

const initialForm = { title: '', description: '' };
const TODOS_PER_PAGE = 12;

function Pagination({ page, pageCount, onPageChange, position }) {
  return (
    <nav className="pagination" aria-label={`Todo pages ${position}`}>
      <button
        type="button"
        className="secondary-button"
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1}
      >
        Previous
      </button>
      <span>Page {page} of {pageCount}</span>
      <button
        type="button"
        className="secondary-button"
        onClick={() => onPageChange(Math.min(pageCount, page + 1))}
        disabled={page === pageCount}
      >
        Next
      </button>
    </nav>
  );
}

function App() {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [editingTodo, setEditingTodo] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const variables = useMemo(() => ({
    status: filter === 'ALL' ? undefined : filter,
    search: search.trim() || undefined,
  }), [filter, search]);

  const { data, loading, error, refetch } = useQuery(GET_TODOS, {
    variables,
    fetchPolicy: 'cache-and-network',
    onError: () => setMessage({ type: 'error', text: 'Unable to load todos.' }),
  });

  const [createTodo] = useMutation(CREATE_TODO, {
    onCompleted: () => {
      setForm(initialForm);
      setMessage({ type: 'success', text: 'Todo created successfully.' });
      refetch();
    },
    onError: () => setMessage({ type: 'error', text: 'Unable to create todo.' }),
  });

  const [updateTodo] = useMutation(UPDATE_TODO, {
    onCompleted: () => {
      setEditingTodo(null);
      setMessage({ type: 'success', text: 'Todo updated successfully.' });
      refetch();
    },
    onError: () => setMessage({ type: 'error', text: 'Unable to update todo.' }),
  });

  const [deleteTodo] = useMutation(DELETE_TODO, {
    onCompleted: () => {
      setMessage({ type: 'success', text: 'Todo deleted successfully.' });
      refetch();
    },
    onError: () => setMessage({ type: 'error', text: 'Unable to delete todo.' }),
  });

  const [toggleTodoStatus] = useMutation(TOGGLE_TODO_STATUS, {
    onCompleted: () => {
      setMessage({ type: 'success', text: 'Todo status updated.' });
      refetch();
    },
    onError: () => setMessage({ type: 'error', text: 'Unable to update todo status.' }),
  });

  const todos = data?.todos ?? [];
  const total = todos.length;
  const pending = todos.filter((todo) => todo.status === 'PENDING').length;
  const completed = todos.filter((todo) => todo.status === 'COMPLETED').length;
  const pageCount = Math.max(1, Math.ceil(total / TODOS_PER_PAGE));
  const page = Math.min(currentPage, pageCount);
  const visibleTodos = todos.slice((page - 1) * TODOS_PER_PAGE, page * TODOS_PER_PAGE);

  const handleFilterChange = (option) => {
    setFilter(option);
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setMessage({ type: 'error', text: 'Todo title is required.' });
      return;
    }

    setIsSubmitting(true);

    try {
      await createTodo({ variables: { input: { title: form.title, description: form.description } } });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSave = async (event) => {
    event.preventDefault();

    if (!editingTodo?.title?.trim()) {
      setMessage({ type: 'error', text: 'Todo title is required.' });
      return;
    }

    setIsSubmitting(true);

    try {
      await updateTodo({
        variables: {
          id: editingTodo.id,
          input: {
            title: editingTodo.title,
            description: editingTodo.description,
            status: editingTodo.status,
          },
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this todo?');
    if (!confirmed) return;

    setIsSubmitting(true);
    try {
      await deleteTodo({ variables: { id } });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (id) => {
    setIsSubmitting(true);
    try {
      await toggleTodoStatus({ variables: { id } });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="header">
        <div>
          <p className="eyebrow">Productivity dashboard</p>
          <h1>Todo List</h1>
        </div>
        <p className="subtitle">Manage your tasks efficiently</p>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <span>Total</span>
          <strong>{total}</strong>
        </div>
        <div className="stat-card">
          <span>Pending</span>
          <strong>{pending}</strong>
        </div>
        <div className="stat-card">
          <span>Completed</span>
          <strong>{completed}</strong>
        </div>
      </section>

      <section className="panel form-panel">
        <h2>Add Todos</h2>
        <form onSubmit={handleSubmit} className="todo-form">
          <label>
            <span>Title</span>
            <input
              type="text"
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              placeholder="Enter task title"
              disabled={isSubmitting}
            />
          </label>

          <label>
            <span>Description</span>
            <textarea
              rows="4"
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              placeholder="Add details"
              disabled={isSubmitting}
            />
          </label>

          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add Todo'}
          </button>
        </form>
      </section>

      <section className="toolbar panel">
        <div className="filters" aria-label="Todo filters">
          {['ALL', 'PENDING', 'COMPLETED'].map((option) => (
            <button
              key={option}
              type="button"
              className={filter === option ? 'filter active' : 'filter'}
              onClick={() => handleFilterChange(option)}
            >
              {option === 'ALL' ? 'All' : option === 'PENDING' ? 'Pending' : 'Completed'}
            </button>
          ))}
        </div>

        <label className="search-box">
          <span>Search</span>
          <input
            type="search"
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search todos..."
          />
        </label>
      </section>

      {message.text && <div className={`message ${message.type}`}>{message.text}</div>}

      {loading && <div className="status">Loading todos...</div>}
      {error && <div className="status error">Unable to load todos.</div>}

      {!loading && !error && todos.length > 0 && pageCount > 1 && (
        <Pagination
          page={page}
          pageCount={pageCount}
          onPageChange={setCurrentPage}
          position="top"
        />
      )}

      {!loading && !error && (
        <section className="todo-list">
          {todos.length === 0 ? (
            <div className="empty-state">No todos match your current filters.</div>
          ) : (
            visibleTodos.map((todo) => (
              <article className="todo-card" key={todo.id}>
                <div className="todo-top-row">
                  <h3 className={todo.status === 'COMPLETED' ? 'completed-title' : ''}>{todo.title}</h3>
                  <span className={todo.status === 'COMPLETED' ? 'status-badge complete' : 'status-badge pending'}>
                    {todo.status === 'COMPLETED' ? 'Completed' : 'Pending'}
                  </span>
                </div>

                <p className="description">{todo.description || 'No description provided.'}</p>

                <div className="meta">
                  <span>Created: {new Date(todo.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="actions">
                  <button type="button" className="secondary-button" onClick={() => handleToggle(todo.id)} disabled={isSubmitting}>
                    {todo.status === 'COMPLETED' ? 'Mark Pending' : 'Complete'}
                  </button>
                  <button type="button" className="secondary-button" onClick={() => setEditingTodo(todo)} disabled={isSubmitting}>
                    Edit
                  </button>
                  <button type="button" className="danger-button" onClick={() => handleDelete(todo.id)} disabled={isSubmitting}>
                    Delete
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {!loading && !error && todos.length > 0 && pageCount > 1 && (
        <Pagination
          page={page}
          pageCount={pageCount}
          onPageChange={setCurrentPage}
          position="bottom"
        />
      )}

      {editingTodo && (
        <div className="modal-backdrop" onClick={() => setEditingTodo(null)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <h2>Edit Todo</h2>
            <form onSubmit={handleEditSave} className="todo-form">
              <label>
                <span>Title</span>
                <input
                  type="text"
                  value={editingTodo.title}
                  onChange={(event) => setEditingTodo((current) => ({ ...current, title: event.target.value }))}
                  disabled={isSubmitting}
                />
              </label>

              <label>
                <span>Description</span>
                <textarea
                  rows="4"
                  value={editingTodo.description || ''}
                  onChange={(event) => setEditingTodo((current) => ({ ...current, description: event.target.value }))}
                  disabled={isSubmitting}
                />
              </label>

              <label>
                <span>Status</span>
                <select
                  value={editingTodo.status}
                  onChange={(event) => setEditingTodo((current) => ({ ...current, status: event.target.value }))}
                  disabled={isSubmitting}
                >
                  <option value="PENDING">Pending</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </label>

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setEditingTodo(null)} disabled={isSubmitting}>
                  Cancel
                </button>
                <button type="submit" className="primary-button" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
