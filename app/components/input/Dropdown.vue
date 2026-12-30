<template>
  <select v-model="value">
    <option disabled value="">Please select one</option>
    <option v-for="option of options" :value="option.key">
      {{ option.name }}
    </option>
  </select>
</template>
<script setup>
const props = defineProps({
  options: Array,
});
const value = defineModel();
</script>
