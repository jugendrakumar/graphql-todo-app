import db from '../config/database.js';

const normalizeTodo = (row) => ({
  id: String(row.id),
  title: row.title,
  description: row.description,
  status: row.status === 'completed' ? 'COMPLETED' : 'PENDING',
  createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
  updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
});

const getAllTodos = async ({ status, search } = {}) => {
  const conditions = [];
  const values = [];

  if (status) {
    conditions.push('status = ?');
    values.push(status.toLowerCase());
  }

  if (search) {
    conditions.push('(title LIKE ? OR description LIKE ?)');
    const term = `%${search}%`;
    values.push(term, term);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await db.execute(
    `SELECT * FROM todos ${whereClause} ORDER BY created_at DESC`,
    values
  );

  return rows.map(normalizeTodo);
};

const getTodoById = async (id) => {
  const [rows] = await db.execute('SELECT * FROM todos WHERE id = ?', [id]);
  if (!rows.length) {
    return null;
  }
  return normalizeTodo(rows[0]);
};

const createTodo = async ({ title, description }) => {
  const [result] = await db.execute(
    'INSERT INTO todos (title, description, status) VALUES (?, ?, ?)',
    [title.trim(), description ? description.trim() : null, 'pending']
  );

  return getTodoById(result.insertId);
};

const updateTodo = async (id, updates) => {
  const fields = [];
  const values = [];

  if (updates.title !== undefined) {
    fields.push('title = ?');
    values.push(updates.title.trim());
  }

  if (updates.description !== undefined) {
    fields.push('description = ?');
    values.push(updates.description ? updates.description.trim() : null);
  }

  if (updates.status !== undefined) {
    fields.push('status = ?');
    values.push(updates.status.toLowerCase());
  }

  if (!fields.length) {
    return getTodoById(id);
  }

  values.push(id);
  await db.execute(`UPDATE todos SET ${fields.join(', ')} WHERE id = ?`, values);
  return getTodoById(id);
};

const deleteTodo = async (id) => {
  const [result] = await db.execute('DELETE FROM todos WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const toggleTodoStatus = async (id) => {
  const todo = await getTodoById(id);
  if (!todo) {
    return null;
  }

  const nextStatus = todo.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
  return updateTodo(id, { status: nextStatus });
};

export default {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
  toggleTodoStatus,
};
