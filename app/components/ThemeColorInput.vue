<template>
  <ColorPicker :model-value="value" @update:model-value="onValueUpdated">
    <div class="flex flex-col gap-1">
      <button
        class="w-full rounded-md border border-current/30 px-2 py-1.5 text-sm hover:cursor-pointer hover:bg-highlight-(--widgetBackgroundColor)"
        @click="onMatchTheme"
      >
        Reset to theme
      </button>
      <p v-if="isMatched" class="text-center text-sm">
        currently bound to theme
      </p>
    </div>
  </ColorPicker>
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
