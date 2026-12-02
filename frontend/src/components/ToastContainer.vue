<script setup>
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-vue-next';
import { useToast } from '../composables/useToast.js';

const { toasts, dismissToast } = useToast();

const styles = {
  success: { icon: CheckCircle2, color: '#10b981' },
  error: { icon: AlertCircle, color: '#ef4444' },
  info: { icon: Info, color: '#6366f1' },
};
</script>

<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed bottom-4 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 sm:right-6 sm:bottom-6 sm:left-auto sm:translate-x-0"
      aria-live="polite"
    >
      <TransitionGroup name="toast">
        <div
          v-for="item in toasts"
          :key="item.id"
          class="pointer-events-auto relative flex items-center gap-3 overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/95 px-4 py-3 text-sm text-white shadow-[0_20px_40px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl"
        >
          <component :is="styles[item.type].icon" class="h-4 w-4 shrink-0" :style="{ color: styles[item.type].color }" />
          <span class="flex-1 text-[13px] font-medium">{{ item.message }}</span>
          <button
            type="button"
            @click="dismissToast(item.id)"
            aria-label="Dismiss notification"
            class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-white/50 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X class="h-3.5 w-3.5" />
          </button>
          <span
            class="absolute bottom-0 left-0 h-[2px] w-full origin-left"
            :style="{ backgroundColor: styles[item.type].color, animation: `toast-progress ${item.duration}ms linear forwards` }"
          />
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
