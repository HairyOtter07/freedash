<template>
  <div class="flex flex-row justify-between">
    <p>{{ THEME_SCHEMA[optionKey].name }}</p>
    <ColorInput :model-value="value" @update:model-value="onValueUpdated">
      <button
        :disabled="isMatched"
        class="w-full rounded-md border border-current/30 px-2 py-1.5 text-sm enabled:hover:cursor-pointer enabled:hover:bg-highlight-(--widgetBackgroundColor) disabled:opacity-50"
        @click="onMatchTheme"
      >
        {{ isMatched ? "Using theme color" : "Reset to theme" }}
      </button>
    </ColorInput>
  </div>
</template>
<script setup>
const props = defineProps({
  optionKey: String,
});

const localTheme = defineModel();

const globalTheme = useTheme();

const isMatched = computed(() => {
  return !localTheme.value[props.optionKey];
});

const value = computed(() => {
  if (isMatched.value) {
    return globalTheme.value[props.optionKey];
  }
  return localTheme.value[props.optionKey];
});

const onValueUpdated = (newValue) => {
  localTheme.value[props.optionKey] = newValue;
};

const onMatchTheme = () => {
  delete localTheme.value[props.optionKey];
};
</script>
