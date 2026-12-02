import { computed, onBeforeUnmount, ref } from 'vue';
import { notesApi } from '../api/notesApi.js';
import { useToast } from './useToast.js';

const SLOW_LOAD_HINT_DELAY_MS = 3000;

/**
 * Composable managing note state, search/sort filtering, and CRUD API mutations.
 */
export function useNotes() {
  const notes = ref([]);
  const loading = ref(false);
  const slowLoading = ref(false);
  const submitting = ref(false);
  const deletingId = ref(null);
  const error = ref('');
  const searchQuery = ref('');
  const sortBy = ref('updated_desc');

  const toast = useToast();

  const filteredNotes = computed(() => {
    const query = searchQuery.value.trim().toLowerCase();
    const list = query
      ? notes.value.filter(
          (note) =>
            note.title.toLowerCase().includes(query) ||
            note.content.toLowerCase().includes(query)
        )
      : [...notes.value];

    list.sort((a, b) => {
      if (sortBy.value === 'title_asc') {
        const cmp = a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
        return cmp !== 0 ? cmp : b.id - a.id;
      }
      if (sortBy.value === 'created_desc') {
        const diff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        return diff !== 0 ? diff : b.id - a.id;
      }
      const diff = new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      return diff !== 0 ? diff : b.id - a.id;
    });

    return list;
  });

  let slowTimer = null;

  function clearSlowTimer() {
    if (slowTimer !== null) {
      clearTimeout(slowTimer);
      slowTimer = null;
    }
    slowLoading.value = false;
  }

  onBeforeUnmount(clearSlowTimer);

  async function fetchNotes() {
    loading.value = true;
    error.value = '';
    clearSlowTimer();
    slowTimer = setTimeout(() => {
      slowLoading.value = true;
    }, SLOW_LOAD_HINT_DELAY_MS);
    try {
      const response = await notesApi.getAll();
      notes.value = Array.isArray(response?.data) ? response.data : [];
    } catch (err) {
      error.value = err.message || 'Failed to load notes.';
      toast.error(error.value);
    } finally {
      clearSlowTimer();
      loading.value = false;
    }
  }

  async function createNote(payload) {
    submitting.value = true;
    try {
      const response = await notesApi.create(payload);
      if (response?.data) {
        notes.value = [response.data, ...notes.value];
      }
      toast.success('Note created.');
      return response?.data;
    } catch (err) {
      if (!err?.details) {
        toast.error(err.message || 'Failed to create note.');
      }
      throw err;
    } finally {
      submitting.value = false;
    }
  }

  async function updateNote(id, payload) {
    submitting.value = true;
    try {
      const response = await notesApi.update(id, payload);
      if (response?.data) {
        notes.value = notes.value.map((note) =>
          note.id === id ? response.data : note
        );
      }
      toast.success('Note updated.');
      return response?.data;
    } catch (err) {
      if (!err?.details) {
        toast.error(err.message || 'Failed to update note.');
      }
      throw err;
    } finally {
      submitting.value = false;
    }
  }

  async function deleteNote(id) {
    deletingId.value = id;
    try {
      await notesApi.remove(id);
      notes.value = notes.value.filter((note) => note.id !== id);
      toast.success('Note deleted.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete note.');
      throw err;
    } finally {
      deletingId.value = null;
    }
  }

  return {
    notes,
    filteredNotes,
    loading,
    slowLoading,
    submitting,
    deletingId,
    error,
    searchQuery,
    sortBy,
    fetchNotes,
    createNote,
    updateNote,
    deleteNote,
  };
}
