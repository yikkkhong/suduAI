<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { Loader2, X } from 'lucide-vue-next';
import { formatFullDateTime } from '../utils/formatDate.js';

const MAX_TITLE_LENGTH = 200;
const MAX_CONTENT_LENGTH = 50000;

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  note: {
    type: Object,
    default: null,
  },
  submitting: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'save']);

const title = ref('');
const content = ref('');
const fieldErrors = ref({ title: '', content: '' });
const formError = ref('');
const titleInputRef = ref(null);

const isEditMode = computed(() => Boolean(props.note));

watch(
  () => [props.open, props.note],
  async ([isOpen]) => {
    if (isOpen) {
      title.value = props.note?.title ?? '';
      content.value = props.note?.content ?? '';
      fieldErrors.value = { title: '', content: '' };
      formError.value = '';
      await nextTick();
      titleInputRef.value?.focus();
    }
  }
);

function handleKeydown(event) {
  if (!props.open) return;
  if (event.key === 'Escape' && !props.submitting) {
    emit('close');
  } else if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault();
    handleSubmit();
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

function validate() {
  const errors = { title: '', content: '' };
  const trimmedTitle = title.value.trim();
  const trimmedContent = content.value.trim();

  if (!trimmedTitle) {
    errors.title = 'Please enter a title for your note.';
  } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
  }

  if (!trimmedContent) {
    errors.content = 'Please write some content for your note.';
  } else if (trimmedContent.length > MAX_CONTENT_LENGTH) {
    errors.content = `Content must be ${MAX_CONTENT_LENGTH} characters or fewer.`;
  }

  fieldErrors.value = errors;
  return !errors.title && !errors.content;
}

function handleSubmit() {
  if (props.submitting) return;
  formError.value = '';
  if (!validate()) return;

  emit('save', {
    id: props.note?.id ?? null,
    title: title.value.trim(),
    content: content.value.trim(),
    onServerError(err) {
      if (err?.details) {
        fieldErrors.value = {
          title: err.details.title || '',
          content: err.details.content || '',
        };
      }
      formError.value = err?.message || 'Unable to save note. Please try again.';
    },
  });
}

function handleBackdropClick() {
  if (!props.submitting) {
    emit('close');
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/30 p-4 backdrop-blur-md"
        @click.self="handleBackdropClick"
        role="dialog"
        aria-modal="true"
        :aria-label="isEditMode ? 'Edit note' : 'Create new note'"
      >
        <div
          class="modal-panel w-full max-w-2xl overflow-hidden rounded-3xl border border-black/[0.06] bg-white/95 shadow-[0_40px_80px_-24px_rgba(0,0,0,0.35)] backdrop-blur-xl"
        >
          <div class="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
            <div>
              <h2 class="text-base font-semibold text-neutral-900">
                {{ isEditMode ? 'Edit Note' : 'New Note' }}
              </h2>
              <p
                v-if="isEditMode && note"
                class="mt-0.5 text-xs text-neutral-400"
              >
                Created {{ formatFullDateTime(note.created_at) }} · Updated
                {{ formatFullDateTime(note.updated_at) }}
              </p>
            </div>
            <button
              type="button"
              :disabled="submitting"
              @click="emit('close')"
              aria-label="Close modal"
              class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-50"
            >
              <X class="h-4 w-4" />
            </button>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-4 px-6 py-5" novalidate>
            <div
              v-if="formError"
              class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {{ formError }}
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between">
                <label
                  for="note-title"
                  class="text-xs font-medium text-neutral-700"
                >
                  Title
                </label>
                <span class="text-[11px] text-neutral-400">
                  {{ title.trim().length }} / {{ MAX_TITLE_LENGTH }}
                </span>
              </div>
              <input
                id="note-title"
                ref="titleInputRef"
                v-model="title"
                type="text"
                :maxlength="MAX_TITLE_LENGTH"
                placeholder="Give your note a clear title..."
                @input="fieldErrors.title = ''"
                class="w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors focus:ring-2 focus:outline-none"
                :class="
                  fieldErrors.title
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-500/10'
                    : 'border-neutral-200 focus:border-neutral-400 focus:ring-neutral-900/5'
                "
              />
              <p v-if="fieldErrors.title" class="mt-1 text-xs text-red-600">
                {{ fieldErrors.title }}
              </p>
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between">
                <label
                  for="note-content"
                  class="text-xs font-medium text-neutral-700"
                >
                  Content
                </label>
                <span class="text-[11px] text-neutral-400">
                  {{ content.trim().length.toLocaleString() }} chars
                </span>
              </div>
              <textarea
                id="note-content"
                v-model="content"
                rows="8"
                placeholder="Write your note details, checklists, or snippets..."
                @input="fieldErrors.content = ''"
                class="w-full resize-y rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-neutral-900 placeholder:text-neutral-400 transition-colors focus:ring-2 focus:outline-none"
                :class="
                  fieldErrors.content
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-500/10'
                    : 'border-neutral-200 focus:border-neutral-400 focus:ring-neutral-900/5'
                "
              />
              <p v-if="fieldErrors.content" class="mt-1 text-xs text-red-600">
                {{ fieldErrors.content }}
              </p>
            </div>

            <div class="flex items-center justify-between border-t border-neutral-100 pt-4">
              <span class="hidden text-[11px] text-neutral-400 sm:inline">
                Tip: Press <kbd class="rounded border border-neutral-200 px-1 py-0.5 font-sans">Ctrl</kbd> +
                <kbd class="rounded border border-neutral-200 px-1 py-0.5 font-sans">Enter</kbd> to save
              </span>
              <div class="ml-auto flex items-center gap-2.5">
                <button
                  type="button"
                  :disabled="submitting"
                  @click="emit('close')"
                  class="cursor-pointer rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  :disabled="submitting"
                  class="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.45)] transition-all hover:-translate-y-px hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <Loader2 v-if="submitting" class="h-4 w-4 animate-spin" />
                  <span>{{ isEditMode ? 'Save Changes' : 'Create Note' }}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
