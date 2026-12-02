<script setup>
import { computed } from 'vue';
import { Clock, Pencil, Trash2 } from 'lucide-vue-next';
import { formatFullDateTime, formatRelativeTime, isNoteEdited } from '../utils/formatDate.js';
import { accentFor } from '../utils/accent.js';

const props = defineProps({
  note: { type: Object, required: true },
});

const emit = defineEmits(['edit', 'delete']);

const accent = computed(() => accentFor(props.note));
const edited = computed(() => isNoteEdited(props.note));
const wordCount = computed(() => props.note.content.trim().split(/\s+/).filter(Boolean).length);

function onMouseMove(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
}
</script>

<template>
  <article
    @click="emit('edit', note)"
    @keydown.enter="emit('edit', note)"
    @mousemove="onMouseMove"
    tabindex="0"
    role="button"
    :aria-label="`Open note ${note.title}`"
    :style="{ '--accent': accent }"
    class="note-card group relative flex h-60 cursor-pointer flex-col overflow-hidden rounded-[20px] border border-black/[0.06] bg-white/80 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_1px_1px_rgba(0,0,0,0.02)] backdrop-blur-sm transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:border-black/[0.09] hover:shadow-[0_20px_40px_-20px_rgba(0,0,0,0.18),0_2px_6px_rgba(0,0,0,0.04)] focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:outline-none"
  >
    <!-- Accent hairline -->
    <span
      class="absolute inset-x-5 top-0 h-px origin-left scale-x-0 transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
      :style="{ background: `linear-gradient(90deg, ${accent}, transparent)` }"
    />

    <div class="relative flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-center gap-2.5">
        <span class="relative flex h-2 w-2 shrink-0">
          <span
            class="absolute inline-flex h-full w-full rounded-full opacity-0 group-hover:animate-ping group-hover:opacity-40"
            :style="{ backgroundColor: accent }"
          />
          <span class="relative inline-flex h-2 w-2 rounded-full" :style="{ backgroundColor: accent }" />
        </span>
        <h3 class="truncate text-[15px] font-semibold tracking-[-0.01em] text-neutral-900">
          {{ note.title }}
        </h3>
      </div>

      <div
        class="flex shrink-0 translate-x-1 items-center gap-0.5 opacity-100 transition-all duration-300 ease-out-expo sm:opacity-0 sm:group-hover:translate-x-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-x-0 sm:group-focus-within:opacity-100"
      >
        <button
          type="button"
          @click.stop="emit('edit', note)"
          aria-label="Edit note"
          title="Edit note"
          class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-all hover:scale-110 hover:bg-neutral-100 hover:text-neutral-900 active:scale-95"
        >
          <Pencil class="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          @click.stop="emit('delete', note)"
          aria-label="Delete note"
          title="Delete note"
          class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-all hover:scale-110 hover:bg-red-50 hover:text-red-600 active:scale-95"
        >
          <Trash2 class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>

    <p class="relative mt-3 line-clamp-5 flex-1 text-[13.5px] leading-[1.65] whitespace-pre-line text-neutral-500">
      {{ note.content }}
    </p>

    <footer class="relative mt-4 flex items-center justify-between gap-2 text-[11px] text-neutral-400">
      <div class="flex items-center gap-1.5" :title="`Updated ${formatFullDateTime(note.updated_at)} · Created ${formatFullDateTime(note.created_at)}`">
        <Clock class="h-3 w-3" />
        <span>Created {{ formatRelativeTime(note.created_at) }}</span>
        <span class="text-neutral-300">·</span>
        <span class="font-medium text-neutral-500">Updated {{ formatRelativeTime(note.updated_at) }}</span>
      </div>
      <div class="flex items-center gap-1.5">
        <span
          v-if="edited"
          class="rounded-full px-2 py-0.5 text-[10px] font-medium"
          :style="{ backgroundColor: `color-mix(in srgb, ${accent} 10%, transparent)`, color: accent }"
        >
          Edited
        </span>
        <span class="tabular-nums">{{ wordCount }}w</span>
      </div>
    </footer>
  </article>
</template>
