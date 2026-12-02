<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { ArrowUpDown, RefreshCw } from 'lucide-vue-next';
import { formatRelativeTime, isNoteEdited } from './utils/formatDate.js';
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

const greeting = computed(() => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
});

const todayLabel = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});

const stats = computed(() => {
  const list = notes.value;
  const words = list.reduce((sum, n) => sum + n.content.trim().split(/\s+/).filter(Boolean).length, 0);
  const latest = list.reduce((acc, n) => (!acc || n.updated_at > acc ? n.updated_at : acc), null);
  return [
    { label: 'Notes', value: list.length },
    { label: 'Edited', value: list.filter(isNoteEdited).length },
    { label: 'Words', value: words.toLocaleString() },
    { label: 'Last activity', value: latest ? formatRelativeTime(latest) : '—' },
  ];
});

const sortOptions = [
  { value: 'updated_desc', label: 'Recent' },
  { value: 'created_desc', label: 'Newest' },
  { value: 'title_asc', label: 'A–Z' },
];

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
  <div class="relative flex min-h-screen flex-col text-neutral-900">
    <!-- Ambient background -->
    <div class="ambient-bg" aria-hidden="true">
      <div class="ambient-orb -top-32 left-[10%] h-[420px] w-[420px] bg-indigo-200/60" />
      <div class="ambient-orb top-[-10%] right-[5%] h-[360px] w-[360px] bg-sky-200/50" style="animation-delay: -8s" />
      <div class="ambient-orb top-[40%] left-[45%] h-[300px] w-[300px] bg-rose-100/50" style="animation-delay: -14s" />
    </div>

    <div class="relative z-10 flex flex-1 flex-col">
      <AppHeader ref="headerRef" v-model="searchQuery" @create="openCreateModal" />

      <main class="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-8 sm:px-6 lg:px-8">
        <!-- Hero -->
        <section class="mb-8">
          <p class="animate-fade-up text-xs font-medium tracking-[0.14em] text-neutral-400 uppercase" style="--d: 0">
            {{ todayLabel }}
          </p>
          <div class="animate-fade-up" style="--d: 1"><h1 class="text-gradient mt-2 text-3xl font-semibold tracking-[-0.035em] sm:text-[40px] sm:leading-[1.1]" style="--d: 1">
            {{ greeting }}.
          </h1></div>
          <p class="animate-fade-up mt-2 max-w-lg text-[15px] text-neutral-500" style="--d: 2">
            Your thoughts, neatly organized. Press
            <kbd class="rounded-md border border-black/[0.08] bg-white px-1.5 py-0.5 font-sans text-xs text-neutral-600 shadow-sm">/</kbd>
            to search anytime.
          </p>

          <!-- Stats -->
          <div class="animate-fade-up mt-6 grid grid-cols-2 overflow-hidden rounded-2xl border border-black/[0.06] bg-white/60 backdrop-blur-sm sm:grid-cols-4" style="--d: 3">
            <div
              v-for="(stat, i) in stats"
              :key="stat.label"
              class="group relative px-5 py-4 transition-colors duration-300 hover:bg-white/80"
              :class="[i > 0 ? 'sm:border-l' : '', i % 2 === 1 ? 'border-l' : '', i > 1 ? 'border-t sm:border-t-0' : '', 'border-black/[0.05]']"
            >
              <p class="text-[11px] font-medium tracking-wide text-neutral-400 uppercase">{{ stat.label }}</p>
              <p class="mt-1 text-xl font-semibold tracking-[-0.02em] text-neutral-900 tabular-nums">
                  {{ loading && notes.length === 0 ? '—' : stat.value }}
                </p>
            </div>
          </div>
        </section>

        <!-- Toolbar -->
        <div class="animate-fade-up mb-4 flex flex-wrap items-center justify-between gap-3" style="--d: 4">
          <div class="flex items-center gap-2.5">
            <h2 class="text-sm font-semibold text-neutral-800">All notes</h2>
            <span class="rounded-full bg-neutral-900/[0.04] px-2.5 py-0.5 text-xs font-medium text-neutral-500 tabular-nums">
              {{ noteCountLabel }}
            </span>
          </div>

          <div class="flex items-center gap-2">
            <div class="relative flex rounded-xl border border-black/[0.06] bg-white/70 p-0.5 backdrop-blur-sm" role="radiogroup" aria-label="Sort notes">
              <ArrowUpDown class="mx-2 h-3.5 w-3.5 self-center text-neutral-400" />
              <button
                v-for="opt in sortOptions"
                :key="opt.value"
                type="button"
                role="radio"
                :aria-checked="sortBy === opt.value"
                @click="sortBy = opt.value"
                class="relative cursor-pointer rounded-[10px] px-3 py-1 text-xs font-medium transition-all duration-300 ease-out-expo"
                :class="sortBy === opt.value ? 'bg-neutral-900 text-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.3)]' : 'text-neutral-500 hover:text-neutral-900'"
              >
                {{ opt.label }}
              </button>
            </div>

            <button
              type="button"
              :disabled="loading"
              @click="fetchNotes"
              title="Refresh notes"
              aria-label="Refresh notes"
              class="group flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-black/[0.06] bg-white/70 text-neutral-500 backdrop-blur-sm transition-all hover:text-neutral-900 active:scale-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                class="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-180"
                :class="{ 'animate-spin': loading }"
              />
            </button>
          </div>
        </div>

        <!-- Error -->
        <Transition name="fade">
          <div
            v-if="error && !loading"
            class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200/80 bg-red-50/80 px-4 py-3 text-sm text-red-800 backdrop-blur-sm"
          >
            <span>{{ error }}</span>
            <button
              type="button"
              @click="fetchNotes"
              class="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-red-700 shadow-sm ring-1 ring-red-200 transition-colors hover:bg-red-50"
            >
              Retry
            </button>
          </div>
        </Transition>

        <!-- Content -->
        <Transition name="fade">
          <div
            v-if="slowLoading && loading"
            role="status"
            aria-live="polite"
            class="mx-auto -mt-1 mb-5 flex w-fit max-w-full items-center gap-2.5 rounded-full border border-black/[0.06] bg-white/80 px-4 py-2 text-xs font-medium text-neutral-500 shadow-[0_1px_2px_rgba(0,0,0,0.04)] backdrop-blur-sm"
          >
            <span class="relative flex h-2 w-2 shrink-0">
              <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />
              <span class="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
            </span>
            <span>Waking up the free-tier API server — first load may take up to 60 seconds...</span>
          </div>
        </Transition>

        <NoteSkeletonGrid v-if="loading && notes.length === 0" />

        <EmptyState v-else-if="!loading && notes.length === 0" mode="empty" @create="openCreateModal" />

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
          appear
          class="relative grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <NoteCard
            v-for="(note, index) in filteredNotes"
            :key="note.id"
            :note="note"
            :style="{ '--d': Math.min(index, 12) }"
            @edit="openEditModal"
            @delete="openDeleteModal"
          />
        </TransitionGroup>
      </main>

      <footer class="pb-6 text-center text-xs text-neutral-400">
        Folio Notes · Vue 3 · Express · SQLite
      </footer>
    </div>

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
