<script setup>
import { Plus, RotateCcw } from 'lucide-vue-next';

defineProps({
  mode: {
    type: String,
    default: 'empty',
    validator: (value) => ['empty', 'no-results'].includes(value),
  },
  query: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['create', 'clear-search']);
</script>

<template>
  <div
    class="mx-auto my-8 flex max-w-md flex-col items-center rounded-3xl border border-dashed border-neutral-200 bg-white/70 px-6 py-14 text-center shadow-2xs"
  >
    <div class="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-neutral-100/90">
      <svg
        v-if="mode === 'empty'"
        class="h-11 w-11 text-neutral-400"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="7"
          width="28"
          height="34"
          rx="4"
          stroke="currentColor"
          stroke-width="2"
          fill="#FFFFFF"
        />
        <path d="M16 16H32" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <path d="M16 23H32" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <path d="M16 30H24" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <circle cx="34" cy="34" r="7" fill="#171717" />
        <path
          d="M34 31V37M31 34H37"
          stroke="#FFFFFF"
          stroke-width="1.8"
          stroke-linecap="round"
        />
      </svg>

      <svg
        v-else
        class="h-11 w-11 text-neutral-400"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle
          cx="21"
          cy="21"
          r="10"
          stroke="currentColor"
          stroke-width="2"
          fill="#FFFFFF"
        />
        <path d="M28.5 28.5L36 36" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
        <path d="M18 21H24" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </div>

    <h2 class="text-base font-semibold text-neutral-900">
      {{ mode === 'empty' ? 'No notes yet' : 'No matching notes' }}
    </h2>

    <p class="mt-1.5 text-sm leading-relaxed text-neutral-500">
      <template v-if="mode === 'empty'">
        Capture ideas, meeting takeaways, or technical snippets in one distraction-free space.
      </template>
      <template v-else>
        Nothing matched <span class="font-medium text-neutral-800">"{{ query }}"</span>. Try a
        different keyword or clear the search filter.
      </template>
    </p>

    <button
      v-if="mode === 'empty'"
      type="button"
      @click="emit('create')"
      class="mt-6 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-all duration-150 hover:bg-neutral-800 active:scale-[0.98]"
    >
      <Plus class="h-4 w-4" />
      <span>Create your first note</span>
    </button>

    <button
      v-else
      type="button"
      @click="emit('clear-search')"
      class="mt-6 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-2xs transition-all duration-150 hover:bg-neutral-50 hover:text-neutral-900"
    >
      <RotateCcw class="h-3.5 w-3.5" />
      <span>Clear search</span>
    </button>
  </div>
</template>
