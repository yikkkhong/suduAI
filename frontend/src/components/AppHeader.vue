<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { Plus, Search, X } from 'lucide-vue-next';

const props = defineProps({
  modelValue: { type: String, default: '' },
});

const emit = defineEmits(['update:modelValue', 'create']);

const searchInputRef = ref(null);
const scrolled = ref(false);
const focused = ref(false);

function onScroll() {
  scrolled.value = window.scrollY > 8;
}

function focusSearch() {
  searchInputRef.value?.focus();
}

function clearSearch() {
  emit('update:modelValue', '');
  searchInputRef.value?.focus();
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }));
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll));

defineExpose({ focusSearch });
</script>

<template>
  <header
    class="sticky top-0 z-30 transition-all duration-500 ease-out-expo"
    :class="scrolled ? 'border-b border-black/[0.06] bg-white/70 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.08)] backdrop-blur-xl' : 'border-b border-transparent bg-transparent'"
  >
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
      <a href="/" class="group flex items-center gap-2.5" aria-label="Folio Notes home">
        <div
          class="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-[10px] bg-neutral-900 text-white shadow-[0_4px_12px_-4px_rgba(0,0,0,0.4)] transition-transform duration-500 ease-out-expo group-hover:rotate-[-6deg] group-hover:scale-105"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M7 4h7l4 4v12H7z" />
            <path d="M14 4v4h4" />
            <path d="M10 13h5M10 16.5h3" />
          </svg>
          <span class="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
        </div>
        <span class="text-[15px] font-semibold tracking-[-0.02em] text-neutral-900">Folio</span>
      </a>

      <div class="order-3 w-full sm:order-2 sm:max-w-md sm:flex-1">
        <div
          class="relative flex items-center rounded-xl border bg-white/80 transition-all duration-300 ease-out-expo"
          :class="focused ? 'border-neutral-300 shadow-[0_0_0_4px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.15)]' : 'border-black/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'"
        >
          <Search
            class="pointer-events-none absolute left-3 h-4 w-4 transition-colors duration-300"
            :class="focused ? 'text-neutral-700' : 'text-neutral-400'"
            :stroke-width="1.8"
          />
          <input
            ref="searchInputRef"
            type="search"
            :value="props.modelValue"
            @input="emit('update:modelValue', $event.target.value)"
            @focus="focused = true"
            @blur="focused = false"
            placeholder="Search notes…"
            aria-label="Search notes by title or content"
            class="w-full bg-transparent py-2 pr-14 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <Transition name="fade" mode="out-in">
            <button
              v-if="props.modelValue"
              key="clear"
              type="button"
              @click="clearSearch"
              aria-label="Clear search"
              class="absolute right-2.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
            >
              <X class="h-3.5 w-3.5" />
            </button>
            <kbd
              v-else
              key="kbd"
              class="pointer-events-none absolute right-2.5 hidden rounded-md border border-black/[0.08] bg-neutral-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-neutral-400 sm:inline-block"
            >/</kbd>
          </Transition>
        </div>
      </div>

      <button
        type="button"
        @click="emit('create')"
        class="group relative order-2 inline-flex cursor-pointer items-center gap-1.5 overflow-hidden rounded-xl bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-300 ease-out-expo hover:-translate-y-px hover:shadow-[0_10px_24px_-8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.12)] active:translate-y-0 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:outline-none sm:order-3"
      >
        <Plus class="h-4 w-4 transition-transform duration-500 ease-out-expo group-hover:rotate-90" :stroke-width="2.2" />
        <span>New note</span>
        <span class="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      </button>
    </div>
  </header>
</template>
