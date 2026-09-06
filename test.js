const assert = require('node:assert');
const { once } = require('node:events');
const { spawn } = require('node:child_process');

(async () => {
  const server = spawn(process.execPath, ['server.js'], {
    cwd: __dirname,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let output = '';
  server.stdout.on('data', (chunk) => {
    output += chunk.toString();
  });
  server.stderr.on('data', (chunk) => {
    output += chunk.toString();
  });

  await new Promise((resolve) => setTimeout(resolve, 500));

  const base = 'http://localhost:4000/graphql';

  async function request(query) {
    const response = await fetch(base, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    return {
      status: response.status,
      body: await response.json(),
    };
  }

  const listResult = await request('query { todos { id text completed } }');
  assert.strictEqual(listResult.status, 200, 'Expected todo query to succeed');
  assert.deepStrictEqual(listResult.body.data.todos, [
    { id: '1', text: 'Learn GraphQL', completed: false },
    { id: '2', text: 'Build a todo app', completed: true },
  ]);

  const addResult = await request('mutation { addTodo(text: "Write tests") { id text completed } }');
  assert.strictEqual(addResult.status, 200, 'Expected addTodo mutation to succeed');
  assert.deepStrictEqual(addResult.body.data.addTodo, {
    id: '3',
    text: 'Write tests',
    completed: false,
  });

  const toggleResult = await request('mutation { toggleTodo(id: "2") { id text completed } }');
  assert.strictEqual(toggleResult.status, 200, 'Expected toggleTodo mutation to succeed');
  assert.deepStrictEqual(toggleResult.body.data.toggleTodo, {
    id: '2',
    text: 'Build a todo app',
    completed: false,
  });

  server.kill('SIGTERM');
  console.log('All GraphQL todo tests passed');
})();
