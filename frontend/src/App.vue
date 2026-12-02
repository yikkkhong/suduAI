<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { ArrowUpDown, RefreshCw } from 'lucide-vue-next';
import AppHeader from './components/AppHeader.vue';
import DeleteConfirmModal from './components/DeleteConfirmModal.vue';
import EmptyState from './components/EmptyState.vue';
import NoteCard from './components/NoteCard.vue';
import NoteEditorModal from './components/NoteEditorModal.vue';
import NoteSkeletonGrid from './components/NoteSkeletonGrid.vue';
import ToastContainer from './components/ToastContainer.vue';
import { useNotes } from './composables/useNotes.js';

const {
  notes,
  filteredNotes,
  loading,
  submitting,
  deletingId,
  error,
  searchQuery,
  sortBy,
  fetchNotes,
  createNote,
  updateNote,
  deleteNote,
} = useNotes();

const headerRef = ref(null);
const editorOpen = ref(false);
const activeNote = ref(null);
const deleteOpen = ref(false);
const noteToDelete = ref(null);

const noteCountLabel = computed(() => {
  const total = notes.value.length;
  const visible = filteredNotes.value.length;
  if (searchQuery.value.trim()) {
    return `${visible} of ${total} ${total === 1 ? 'note' : 'notes'}`;
  }
  return `${total} ${total === 1 ? 'note' : 'notes'}`;
});

function openCreateModal() {
  activeNote.value = null;
  editorOpen.value = true;
}

function openEditModal(note) {
  activeNote.value = note;
  editorOpen.value = true;
}

function closeEditorModal() {
  editorOpen.value = false;
  activeNote.value = null;
}

async function handleSaveNote({ id, title, content, onServerError }) {
  try {
    if (id) {
      await updateNote(id, { title, content });
    } else {
      await createNote({ title, content });
    }
    closeEditorModal();
  } catch (err) {
    onServerError?.(err);
  }
}

function openDeleteModal(note) {
  noteToDelete.value = note;
  deleteOpen.value = true;
}

function closeDeleteModal() {
  deleteOpen.value = false;
  noteToDelete.value = null;
}

async function handleConfirmDelete() {
  if (!noteToDelete.value) return;
  try {
    await deleteNote(noteToDelete.value.id);
    closeDeleteModal();
  } catch {
    // Error toast is handled inside useNotes.
  }
}

function handleGlobalKeydown(event) {
  if (event.key !== '/' || editorOpen.value || deleteOpen.value) return;
  const tag = document.activeElement?.tagName?.toLowerCase();
  const isEditable =
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'select' ||
    document.activeElement?.isContentEditable;
  if (!isEditable) {
    event.preventDefault();
    headerRef.value?.focusSearch();
  }
}

onMounted(() => {
  fetchNotes();
  window.addEventListener('keydown', handleGlobalKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
});
</script>

<template>
  <div class="min-h-screen bg-[#FBFBFA] text-neutral-900">
    <AppHeader
      ref="headerRef"
      v-model="searchQuery"
      @create="openCreateModal"
    />

    <main class="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8">
      <!-- Workspace Toolbar -->
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <h2 class="text-sm font-medium text-neutral-700">All Notes</h2>
          <span
            class="rounded-full border border-neutral-200/80 bg-white px-2.5 py-0.5 text-xs font-medium text-neutral-500"
          >
            {{ noteCountLabel }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <div class="relative flex items-center">
            <ArrowUpDown
              class="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-neutral-400"
            />
            <select
              v-model="sortBy"
              aria-label="Sort notes"
              class="cursor-pointer appearance-none rounded-xl border border-neutral-200 bg-white py-1.5 pr-7 pl-8 text-xs font-medium text-neutral-700 shadow-2xs transition-colors hover:border-neutral-300 focus:border-neutral-400 focus:outline-none"
            >
              <option value="updated_desc">Recently Updated</option>
              <option value="created_desc">Newest Created</option>
              <option value="title_asc">Title (A–Z)</option>
            </select>
          </div>

          <button
            type="button"
            :disabled="loading"
            @click="fetchNotes"
            title="Refresh notes"
            aria-label="Refresh notes"
            class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 shadow-2xs transition-colors hover:bg-neutral-50 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': loading }" />
          </button>
        </div>
      </div>

      <!-- Error Alert -->
      <div
        v-if="error && !loading"
        class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-800"
      >
        <span>{{ error }}</span>
        <button
          type="button"
          @click="fetchNotes"
          class="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-red-700 shadow-2xs ring-1 ring-red-200 transition-colors hover:bg-red-50"
        >
          Retry
        </button>
      </div>

      <!-- Content States -->
      <NoteSkeletonGrid v-if="loading && notes.length === 0" />

      <EmptyState
        v-else-if="!loading && notes.length === 0"
        mode="empty"
        @create="openCreateModal"
      />

      <EmptyState
        v-else-if="filteredNotes.length === 0"
        mode="no-results"
        :query="searchQuery"
        @clear-search="searchQuery = ''"
      />

      <TransitionGroup
        v-else
        name="card-list"
        tag="div"
        class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <NoteCard
          v-for="note in filteredNotes"
          :key="note.id"
          :note="note"
          @edit="openEditModal"
          @delete="openDeleteModal"
        />
      </TransitionGroup>
    </main>

    <NoteEditorModal
      :open="editorOpen"
      :note="activeNote"
      :submitting="submitting"
      @close="closeEditorModal"
      @save="handleSaveNote"
    />

    <DeleteConfirmModal
      :open="deleteOpen"
      :note="noteToDelete"
      :deleting="deletingId !== null"
      @close="closeDeleteModal"
      @confirm="handleConfirmDelete"
    />

    <ToastContainer />
  </div>
</template>
