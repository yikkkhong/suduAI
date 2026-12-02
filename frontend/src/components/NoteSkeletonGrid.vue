<template>
  <div
    class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    aria-label="Loading notes"
  >
    <div
      v-for="item in 6"
      :key="item"
      class="flex h-52 flex-col justify-between rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs"
    >
      <div class="space-y-3">
        <div class="h-5 w-3/5 animate-pulse rounded-md bg-neutral-200/80" />
        <div class="space-y-2 pt-1">
          <div class="h-3.5 w-full animate-pulse rounded bg-neutral-100" />
          <div class="h-3.5 w-11/12 animate-pulse rounded bg-neutral-100" />
          <div class="h-3.5 w-4/5 animate-pulse rounded bg-neutral-100" />
        </div>
      </div>
      <div class="flex items-center justify-between border-t border-neutral-100 pt-3">
        <div class="h-3 w-24 animate-pulse rounded bg-neutral-100" />
        <div class="h-3 w-20 animate-pulse rounded bg-neutral-100" />
      </div>
    </div>
  </div>
</template>
