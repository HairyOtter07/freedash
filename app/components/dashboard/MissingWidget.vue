<template>
  <div
    class="flex h-full w-full flex-col items-center justify-center gap-1 p-4 text-center"
  >
    <p class="font-bold">Widget unavailable</p>
    <p class="text-sm text-current/60">
      "{{ type }}" isn't installed. Its data is still saved.
    </p>
  </div>
</template>
<script setup>
defineProps({
  type: String,
});
</script>
