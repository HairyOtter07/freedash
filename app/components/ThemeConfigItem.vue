<template>
  <div class="flex flex-row justify-between">
    <p>{{ THEME_SCHEMA[optionKey].name }}</p>
    <ThemeColorInput v-model="theme" :option-key="optionKey" />
  </div>
</template>
<script setup>
const props = defineProps({
  optionKey: String,
});

const theme = defineModel();
</script>
