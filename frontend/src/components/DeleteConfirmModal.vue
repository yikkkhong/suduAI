<script setup>
import { onBeforeUnmount, watch } from 'vue';
import { AlertTriangle, Loader2 } from 'lucide-vue-next';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  note: {
    type: Object,
    default: null,
  },
  deleting: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'confirm']);

function handleKeydown(event) {
  if (props.open && event.key === 'Escape' && !props.deleting) {
    emit('close');
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeydown);
    } else {
      window.removeEventListener('keydown', handleKeydown);
    }
  }
);

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/30 p-4 backdrop-blur-md"
        @click.self="!deleting && emit('close')"
        role="alertdialog"
        aria-modal="true"
        aria-label="Confirm note deletion"
      >
        <div
          class="modal-panel w-full max-w-md rounded-3xl border border-black/[0.06] bg-white/95 p-6 shadow-[0_40px_80px_-24px_rgba(0,0,0,0.35)] backdrop-blur-xl"
        >
          <div class="flex items-start gap-3.5">
            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-8 ring-red-50/50"
            >
              <AlertTriangle class="h-5 w-5" />
            </div>
            <div class="min-w-0 flex-1">
              <h2 class="text-base font-semibold text-neutral-900">Delete Note</h2>
              <p class="mt-1.5 text-sm leading-relaxed text-neutral-600">
                Are you sure you want to delete
                <span class="font-medium text-neutral-900">"{{ note?.title }}"</span>? This
                action cannot be undone.
              </p>
            </div>
          </div>

          <div class="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              :disabled="deleting"
              @click="emit('close')"
              class="cursor-pointer rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              :disabled="deleting"
              @click="emit('confirm')"
              class="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-all hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Loader2 v-if="deleting" class="h-4 w-4 animate-spin" />
              <span>Delete Note</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
