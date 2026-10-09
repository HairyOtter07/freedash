<template>
  <div class="flex flex-row justify-between">
    <p>{{ THEME_SCHEMA[optionKey].name }}</p>
    <ThemeColorInput
      v-if="isMatchTheme"
      v-model:value="globalTheme[optionKey]"
      v-model:match="isMatchTheme"
    />
    <ThemeColorInput
      v-else
      v-model:value="theme[optionKey]"
      v-model:match="isMatchTheme"
    />
  </div>
</template>
<script setup>
const props = defineProps({
  optionKey: String,
});

const globalTheme = useTheme();

const theme = defineModel();
const isMatchTheme = computed({
  get() {
    return !theme.value[props.optionKey];
  },
  set(newValue) {
    if (newValue) delete theme.value[props.optionKey];
    else theme.value[props.optionKey] = globalTheme.value[props.optionKey];
  },
});
</script>
