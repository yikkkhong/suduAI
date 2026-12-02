import { Router } from 'express';
import { createNotesController } from '../controllers/notesController.js';

/**
 * Create the Express router for /api/notes endpoints.
 */
export function createNotesRouter(db) {
  const router = Router();
  const controller = createNotesController(db);

  router.get('/', controller.listNotes);
  router.get('/:id', controller.getNoteById);
  router.post('/', controller.createNote);
  router.put('/:id', controller.updateNote);
  router.delete('/:id', controller.deleteNote);

  return router;
}
