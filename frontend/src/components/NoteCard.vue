<script setup>
import { computed } from 'vue';
import { Pencil, Trash2 } from 'lucide-vue-next';
import {
  formatFullDateTime,
  formatRelativeTime,
  isNoteEdited,
} from '../utils/formatDate.js';

const props = defineProps({
  note: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['edit', 'delete']);

const edited = computed(() => isNoteEdited(props.note));
const createdRelative = computed(() => formatRelativeTime(props.note.created_at));
const updatedRelative = computed(() => formatRelativeTime(props.note.updated_at));
const createdTooltip = computed(() => `Created ${formatFullDateTime(props.note.created_at)}`);
const updatedTooltip = computed(() => `Updated ${formatFullDateTime(props.note.updated_at)}`);
</script>

<template>
  <article
    @click="emit('edit', note)"
    tabindex="0"
    @keydown.enter="emit('edit', note)"
    role="button"
    :aria-label="`Open note ${note.title}`"
    class="group relative flex h-56 cursor-pointer flex-col justify-between rounded-2xl border border-neutral-200/85 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:outline-none"
  >
    <div class="min-h-0 flex-1">
      <div class="flex items-start justify-between gap-2">
        <div class="flex min-w-0 items-center gap-2">
          <h3 class="truncate text-[15px] font-semibold tracking-tight text-neutral-900">
            {{ note.title }}
          </h3>
          <span
            v-if="edited"
            class="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-500"
          >
            Edited
          </span>
        </div>

        <div
          class="flex shrink-0 items-center gap-1 opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
        >
          <button
            type="button"
            @click.stop="emit('edit', note)"
            aria-label="Edit note"
            title="Edit note"
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
          >
            <Pencil class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            @click.stop="emit('delete', note)"
            aria-label="Delete note"
            title="Delete note"
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <p
        class="mt-2.5 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-neutral-600"
      >
        {{ note.content }}
      </p>
    </div>

    <footer
      class="mt-3 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-[11px] text-neutral-400"
    >
      <span :title="createdTooltip" class="truncate">
        Created {{ createdRelative }}
      </span>
      <span :title="updatedTooltip" class="shrink-0 font-medium text-neutral-500">
        Updated {{ updatedRelative }}
      </span>
    </footer>
  </article>
</template>
