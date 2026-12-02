const MAX_TITLE_LENGTH = 200;
const MAX_CONTENT_LENGTH = 50000;

const SORT_CLAUSES = {
  updated_desc: 'updated_at DESC, id DESC',
  created_desc: 'created_at DESC, id DESC',
  title_asc: 'LOWER(title) ASC, id DESC',
};

/**
 * Parse a positive integer route parameter; returns null when invalid.
 */
function parseNoteId(rawId) {
  if (typeof rawId !== 'string' || !/^[1-9]\d*$/.test(rawId)) {
    return null;
  }
  const parsed = Number(rawId);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

/**
 * Escape LIKE wildcards so user search input is treated as literal text.
 */
function escapeLikeTerm(term) {
  return term.replace(/[\\%_]/g, '\\$&');
}

/**
 * Validate and normalize note creation/update payloads.
 */
function validateNotePayload(body) {
  const errors = {};
  const rawTitle = body?.title;
  const rawContent = body?.content;

  let title = '';
  if (typeof rawTitle !== 'string') {
    errors.title = 'Title must be a string.';
  } else {
    title = rawTitle.trim();
    if (!title) {
      errors.title = 'Title is required.';
    } else if (title.length > MAX_TITLE_LENGTH) {
      errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
    }
  }

  let content = '';
  if (typeof rawContent !== 'string') {
    errors.content = 'Content must be a string.';
  } else {
    content = rawContent.trim();
    if (!content) {
      errors.content = 'Content is required.';
    } else if (content.length > MAX_CONTENT_LENGTH) {
      errors.content = `Content must be ${MAX_CONTENT_LENGTH} characters or fewer.`;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: { title, content },
  };
}

/**
 * Build Express route handlers bound to the provided SQLite database instance.
 */
export function createNotesController(db) {
  const selectByIdStmt = db.prepare(
    'SELECT id, title, content, created_at, updated_at FROM notes WHERE id = ?'
  );
  const insertStmt = db.prepare(
    'INSERT INTO notes (title, content, created_at, updated_at) VALUES (?, ?, ?, ?)'
  );
  const updateStmt = db.prepare(
    'UPDATE notes SET title = ?, content = ?, updated_at = ? WHERE id = ?'
  );
  const deleteStmt = db.prepare('DELETE FROM notes WHERE id = ?');

  return {
    listNotes(req, res) {
      const searchQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const sortKey =
        typeof req.query.sort === 'string' && SORT_CLAUSES[req.query.sort]
          ? req.query.sort
          : 'updated_desc';
      const orderBy = SORT_CLAUSES[sortKey];

      let rows;
      if (searchQuery) {
        const pattern = `%${escapeLikeTerm(searchQuery.toLowerCase())}%`;
        rows = db
          .prepare(
            `SELECT id, title, content, created_at, updated_at
             FROM notes
             WHERE LOWER(title) LIKE ? ESCAPE '\\' OR LOWER(content) LIKE ? ESCAPE '\\'
             ORDER BY ${orderBy}`
          )
          .all(pattern, pattern);
      } else {
        rows = db
          .prepare(
            `SELECT id, title, content, created_at, updated_at
             FROM notes
             ORDER BY ${orderBy}`
          )
          .all();
      }

      res.json({
        data: rows,
        count: rows.length,
      });
    },

    getNoteById(req, res) {
      const id = parseNoteId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: 'Invalid note ID. Must be a positive integer.' });
      }

      const note = selectByIdStmt.get(id);
      if (!note) {
        return res.status(404).json({ error: 'Note not found' });
      }

      return res.json({ data: note });
    },

    createNote(req, res) {
      const validation = validateNotePayload(req.body);
      if (!validation.valid) {
        return res.status(400).json({
          error: 'Validation failed',
          details: validation.errors,
        });
      }

      const now = new Date().toISOString();
      const result = insertStmt.run(
        validation.data.title,
        validation.data.content,
        now,
        now
      );
      const created = selectByIdStmt.get(result.lastInsertRowid);

      return res.status(201).json({ data: created });
    },

    updateNote(req, res) {
      const id = parseNoteId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: 'Invalid note ID. Must be a positive integer.' });
      }

      const validation = validateNotePayload(req.body);
      if (!validation.valid) {
        return res.status(400).json({
          error: 'Validation failed',
          details: validation.errors,
        });
      }

      const existing = selectByIdStmt.get(id);
      if (!existing) {
        return res.status(404).json({ error: 'Note not found' });
      }

      const now = new Date().toISOString();
      updateStmt.run(validation.data.title, validation.data.content, now, id);
      const updated = selectByIdStmt.get(id);

      return res.json({ data: updated });
    },

    deleteNote(req, res) {
      const id = parseNoteId(req.params.id);
      if (id === null) {
        return res.status(400).json({ error: 'Invalid note ID. Must be a positive integer.' });
      }

      const result = deleteStmt.run(id);
      if (result.changes === 0) {
        return res.status(404).json({ error: 'Note not found' });
      }

      return res.json({
        message: 'Note deleted successfully',
        id,
      });
    },
  };
}
