<script setup>
import { Plus, RotateCcw } from 'lucide-vue-next';

defineProps({
  mode: {
    type: String,
    default: 'empty',
    validator: (value) => ['empty', 'no-results'].includes(value),
  },
  query: { type: String, default: '' },
});

const emit = defineEmits(['create', 'clear-search']);
</script>

<template>
  <div class="animate-fade-up mx-auto my-10 flex max-w-md flex-col items-center px-6 py-12 text-center">
    <!-- Floating stacked-paper illustration -->
    <div class="relative mb-8 h-32 w-40">
      <template v-if="mode === 'empty'">
        <div class="absolute top-4 left-6 h-24 w-20 rotate-[-10deg] rounded-xl border border-black/[0.06] bg-white shadow-sm transition-transform" style="animation: float 6s ease-in-out infinite" />
        <div class="absolute top-2 right-6 h-24 w-20 rotate-[8deg] rounded-xl border border-black/[0.06] bg-white shadow-sm" style="animation: float 6s ease-in-out 1s infinite" />
        <div class="absolute top-0 left-1/2 flex h-28 w-24 -translate-x-1/2 flex-col gap-2 rounded-xl border border-black/[0.07] bg-white p-3 shadow-[0_20px_40px_-16px_rgba(0,0,0,0.2)]" style="animation: float 6s ease-in-out 0.5s infinite">
          <div class="h-1.5 w-2/3 rounded-full bg-neutral-800" />
          <div class="h-1 w-full rounded-full bg-neutral-200" />
          <div class="h-1 w-5/6 rounded-full bg-neutral-200" />
          <div class="h-1 w-3/4 rounded-full bg-neutral-200" />
          <div class="mt-auto flex h-5 w-5 items-center justify-center self-end rounded-full bg-indigo-500 text-white">
            <Plus class="h-3 w-3" :stroke-width="3" />
          </div>
        </div>
      </template>
      <template v-else>
        <div class="absolute top-1/2 left-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-black/[0.06] bg-white shadow-[0_20px_40px_-16px_rgba(0,0,0,0.2)]" style="animation: float 6s ease-in-out infinite">
          <svg viewBox="0 0 48 48" class="h-10 w-10 text-neutral-400" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <circle cx="21" cy="21" r="10" />
            <path d="M28.5 28.5L36 36" />
            <path d="M17 21h8" />
          </svg>
        </div>
      </template>
    </div>

    <h2 class="text-lg font-semibold tracking-[-0.02em] text-neutral-900">
      {{ mode === 'empty' ? 'A blank page, full of potential' : 'Nothing found' }}
    </h2>

    <p class="mt-2 text-sm leading-relaxed text-neutral-500">
      <template v-if="mode === 'empty'">
        No notes yet. Capture ideas, meeting takeaways, or snippets — everything stays organized here.
      </template>
      <template v-else>
        No notes match <span class="font-medium text-neutral-800">“{{ query }}”</span>. Try another keyword.
      </template>
    </p>

    <button
      v-if="mode === 'empty'"
      type="button"
      @click="emit('create')"
      class="group mt-7 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)] transition-all duration-300 ease-out-expo hover:-translate-y-0.5 active:scale-[0.97]"
    >
      <Plus class="h-4 w-4 transition-transform duration-500 group-hover:rotate-90" />
      <span>Create your first note</span>
    </button>

    <button
      v-else
      type="button"
      @click="emit('clear-search')"
      class="mt-7 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:text-neutral-900"
    >
      <RotateCcw class="h-3.5 w-3.5" />
      <span>Clear search</span>
    </button>
  </div>
</template>

<style>
@keyframes float {
  0%, 100% { translate: 0 0; }
  50% { translate: 0 -8px; }
}
</style>
