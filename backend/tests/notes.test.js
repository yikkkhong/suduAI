import assert from 'node:assert/strict';
import { after, beforeEach, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/config/db.js';

describe('Notes REST API', () => {
  const db = createDatabase(':memory:');
  const app = createApp({ db, corsOrigin: '*' });
  let server;
  let baseUrl;

  beforeEach(() => {
    db.exec("DELETE FROM notes; DELETE FROM sqlite_sequence WHERE name = 'notes';");
  });

  // Start server on an ephemeral port before running tests.
  const ready = new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  after(() => {
    server?.close();
    db.close();
  });

  async function requestJson(path, options = {}) {
    await ready;
    const response = await fetch(`${baseUrl}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    const body = await response.json();
    return { status: response.status, body };
  }

  it('GET /api/health returns service ok', async () => {
    const { status, body } = await requestJson('/api/health');
    assert.equal(status, 200);
    assert.equal(body.status, 'ok');
    assert.ok(body.timestamp);
  });

  it('GET /api/notes initially returns an empty list', async () => {
    const { status, body } = await requestJson('/api/notes');
    assert.equal(status, 200);
    assert.deepEqual(body, { data: [], count: 0 });
  });

  it('POST /api/notes creates a note with trimmed fields and timestamps', async () => {
    const { status, body } = await requestJson('/api/notes', {
      method: 'POST',
      body: JSON.stringify({
        title: '  Architecture Decisions  ',
        content: '  Use SQLite WAL mode and Express 5.  ',
      }),
    });

    assert.equal(status, 201);
    assert.equal(body.data.id, 1);
    assert.equal(body.data.title, 'Architecture Decisions');
    assert.equal(body.data.content, 'Use SQLite WAL mode and Express 5.');
    assert.ok(body.data.created_at);
    assert.equal(body.data.created_at, body.data.updated_at);
  });

  it('POST /api/notes validates missing, whitespace-only, and oversized fields', async () => {
    const emptyRes = await requestJson('/api/notes', {
      method: 'POST',
      body: JSON.stringify({ title: '   ', content: '' }),
    });
    assert.equal(emptyRes.status, 400);
    assert.equal(emptyRes.body.error, 'Validation failed');
    assert.ok(emptyRes.body.details.title);
    assert.ok(emptyRes.body.details.content);

    const longTitleRes = await requestJson('/api/notes', {
      method: 'POST',
      body: JSON.stringify({
        title: 'A'.repeat(201),
        content: 'Valid content',
      }),
    });
    assert.equal(longTitleRes.status, 400);
    assert.ok(longTitleRes.body.details.title);
  });

  it('GET /api/notes supports case-insensitive search, wildcard escaping, and sorting', async () => {
    await requestJson('/api/notes', {
      method: 'POST',
      body: JSON.stringify({ title: 'Beta Note', content: '100% test coverage' }),
    });
    await requestJson('/api/notes', {
      method: 'POST',
      body: JSON.stringify({ title: 'Alpha Note', content: 'Regular content' }),
    });

    // Searching '%' should only match the note literally containing '%'.
    const pctSearch = await requestJson('/api/notes?q=%25');
    assert.equal(pctSearch.status, 200);
    assert.equal(pctSearch.body.count, 1);
    assert.equal(pctSearch.body.data[0].title, 'Beta Note');

    const sorted = await requestJson('/api/notes?sort=title_asc');
    assert.equal(sorted.status, 200);
    assert.deepEqual(
      sorted.body.data.map((n) => n.title),
      ['Alpha Note', 'Beta Note']
    );
  });

  it('GET /api/notes/:id validates ID format and handles missing notes', async () => {
    const invalidRes = await requestJson('/api/notes/abc');
    assert.equal(invalidRes.status, 400);

    const missingRes = await requestJson('/api/notes/999');
    assert.equal(missingRes.status, 404);

    const created = await requestJson('/api/notes', {
      method: 'POST',
      body: JSON.stringify({ title: 'Single Fetch', content: 'Read by ID' }),
    });
    const foundRes = await requestJson(`/api/notes/${created.body.data.id}`);
    assert.equal(foundRes.status, 200);
    assert.equal(foundRes.body.data.title, 'Single Fetch');
  });

  it('PUT /api/notes/:id updates fields, preserves created_at, and handles errors', async () => {
    const created = await requestJson('/api/notes', {
      method: 'POST',
      body: JSON.stringify({ title: 'Initial Title', content: 'Initial Body' }),
    });
    const noteId = created.body.data.id;

    // Slight delay ensures updated_at differs from created_at.
    await new Promise((r) => setTimeout(r, 15));

    const updated = await requestJson(`/api/notes/${noteId}`, {
      method: 'PUT',
      body: JSON.stringify({ title: 'Updated Title', content: 'Updated Body' }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.title, 'Updated Title');
    assert.equal(updated.body.data.content, 'Updated Body');
    assert.equal(updated.body.data.created_at, created.body.data.created_at);
    assert.notEqual(updated.body.data.updated_at, created.body.data.created_at);

    const badPayload = await requestJson(`/api/notes/${noteId}`, {
      method: 'PUT',
      body: JSON.stringify({ title: '', content: 'Still here' }),
    });
    assert.equal(badPayload.status, 400);

    const notFound = await requestJson('/api/notes/999', {
      method: 'PUT',
      body: JSON.stringify({ title: 'Missing', content: 'Missing' }),
    });
    assert.equal(notFound.status, 404);
  });

  it('DELETE /api/notes/:id removes a note and subsequent calls return 404', async () => {
    const created = await requestJson('/api/notes', {
      method: 'POST',
      body: JSON.stringify({ title: 'To Delete', content: 'Temporary note' }),
    });
    const noteId = created.body.data.id;

    const deleted = await requestJson(`/api/notes/${noteId}`, { method: 'DELETE' });
    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.id, noteId);

    const fetchAfter = await requestJson(`/api/notes/${noteId}`);
    assert.equal(fetchAfter.status, 404);

    const deleteAgain = await requestJson(`/api/notes/${noteId}`, { method: 'DELETE' });
    assert.equal(deleteAgain.status, 404);
  });

  it('returns 400 for malformed JSON payloads', async () => {
    await ready;
    const response = await fetch(`${baseUrl}/api/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"title": "Broken JSON"',
    });
    const body = await response.json();
    assert.equal(response.status, 400);
    assert.equal(body.error, 'Invalid JSON payload');
  });
});
