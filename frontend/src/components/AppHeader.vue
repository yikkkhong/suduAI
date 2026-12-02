<script setup>
import { ref } from 'vue';
import { FileText, Plus, Search, X } from 'lucide-vue-next';

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:modelValue', 'create']);

const searchInputRef = ref(null);

function focusSearch() {
  searchInputRef.value?.focus();
}

function clearSearch() {
  emit('update:modelValue', '');
  searchInputRef.value?.focus();
}

defineExpose({ focusSearch });
</script>

<template>
  <header
    class="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/85 backdrop-blur-md"
  >
    <div
      class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8"
    >
      <div class="flex items-center gap-2.5">
        <div
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-900 text-white shadow-xs"
        >
          <FileText class="h-4 w-4" :stroke-width="2" />
        </div>
        <div>
          <h1 class="text-base font-semibold tracking-tight text-neutral-900">
            Folio Notes
          </h1>
          <p class="hidden text-xs text-neutral-500 sm:block">
            Clean workspace for notes &amp; snippets
          </p>
        </div>
      </div>

      <div class="order-3 w-full sm:order-2 sm:max-w-sm sm:flex-1">
        <div class="relative flex items-center">
          <Search
            class="pointer-events-none absolute left-3 h-4 w-4 text-neutral-400"
            :stroke-width="1.8"
          />
          <input
            ref="searchInputRef"
            type="search"
            :value="props.modelValue"
            @input="emit('update:modelValue', $event.target.value)"
            placeholder="Search notes by title or content..."
            aria-label="Search notes by title or content"
            class="w-full rounded-xl border border-neutral-200 bg-neutral-50/80 py-2 pr-14 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all duration-150 focus:border-neutral-400 focus:bg-white focus:ring-2 focus:ring-neutral-900/5 focus:outline-none"
          />
          <button
            v-if="props.modelValue"
            type="button"
            @click="clearSearch"
            aria-label="Clear search"
            class="absolute right-2.5 flex h-6 w-6 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-200/70 hover:text-neutral-700"
          >
            <X class="h-3.5 w-3.5" />
          </button>
          <kbd
            v-else
            class="pointer-events-none absolute right-2.5 hidden rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-neutral-400 sm:inline-block"
          >
            /
          </kbd>
        </div>
      </div>

      <div class="order-2 flex items-center sm:order-3">
        <button
          type="button"
          @click="emit('create')"
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition-all duration-150 hover:bg-neutral-800 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Plus class="h-4 w-4" :stroke-width="2.2" />
          <span>New Note</span>
        </button>
      </div>
    </div>
  </header>
</template>
