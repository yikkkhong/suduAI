<template>
  <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading notes">
    <div
      v-for="item in 6"
      :key="item"
      class="animate-fade-up flex h-60 flex-col rounded-[20px] border border-black/[0.06] bg-white/70 p-5"
      :style="{ '--d': item }"
    >
      <div class="flex items-center gap-2.5">
        <div class="shimmer h-2 w-2 rounded-full" />
        <div class="shimmer h-4 w-1/2 rounded-md" />
      </div>
      <div class="mt-4 space-y-2.5">
        <div class="shimmer h-3 w-full rounded" />
        <div class="shimmer h-3 w-11/12 rounded" />
        <div class="shimmer h-3 w-4/5 rounded" />
        <div class="shimmer h-3 w-2/3 rounded" />
      </div>
      <div class="mt-auto flex justify-between">
        <div class="shimmer h-2.5 w-32 rounded" />
        <div class="shimmer h-2.5 w-8 rounded" />
      </div>
    </div>
  </div>
</template>
