<template>
  <InputColor
    :model-value="value ?? globalTheme[themeKey]"
    @update:model-value="(newValue) => (value = newValue)"
  >
    <button
      :disabled="!value"
      class="w-full rounded-md border border-current/30 px-2 py-1.5 text-sm enabled:hover:cursor-pointer enabled:hover:bg-highlight-(--widgetBackgroundColor) disabled:opacity-50"
      @click="value = undefined"
    >
      {{ value ? "Reset to theme" : "Using theme color" }}
    </button>
  </InputColor>
</template>
<script setup>
defineProps({
  themeKey: String,
});

const value = defineModel();

const globalTheme = useTheme();
</script>
