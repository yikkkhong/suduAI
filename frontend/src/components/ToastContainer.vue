<script setup>
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-vue-next';
import { useToast } from '../composables/useToast.js';

const { toasts, dismissToast } = useToast();
</script>

<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      aria-live="polite"
    >
      <TransitionGroup name="toast">
        <div
          v-for="item in toasts"
          :key="item.id"
          class="pointer-events-auto flex items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm shadow-lg"
          :class="{
            'border-emerald-200/80 text-neutral-900': item.type === 'success',
            'border-red-200/90 text-red-900': item.type === 'error',
            'border-neutral-200 text-neutral-900': item.type === 'info',
          }"
        >
          <CheckCircle2
            v-if="item.type === 'success'"
            class="h-4 w-4 shrink-0 text-emerald-600"
          />
          <AlertCircle
            v-else-if="item.type === 'error'"
            class="h-4 w-4 shrink-0 text-red-600"
          />
          <Info v-else class="h-4 w-4 shrink-0 text-neutral-500" />

          <span class="flex-1 text-[13px] font-medium">{{ item.message }}</span>

          <button
            type="button"
            @click="dismissToast(item.id)"
            aria-label="Dismiss notification"
            class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
