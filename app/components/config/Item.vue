<template>
  <div class="flex flex-row justify-between">
    <p>{{ name }}</p>
    <component
      :is="INPUT_COMPONENT_MAP[type]"
      v-model="value"
      v-bind="inputProps"
    />
  </div>
</template>
<script setup>
const props = defineProps({
  name: String,
  type: String,
  inputProps: Object,
});

const value = defineModel();

const INPUT_COMPONENT_MAP = {
  Text: resolveComponent("InputText"),
  Date: resolveComponent("InputDate"),
  Color: resolveComponent("InputColor"),
  Dropdown: resolveComponent("InputDropdown"),
  ThemeColor: resolveComponent("InputThemeColor"),
};
</script>
