<template>
  <div class="flex flex-col gap-2 p-2">
    <h1 class="text-2xl">{{ title }}</h1>
    <hr class="border-t-2 border-(--borderColor)" />
    <ConfigItem
      v-for="(item, key) in schema"
      :key="key"
      :name="item.name"
      :type="item.type"
      v-model="values[key]"
    />
    <p v-if="Object.keys(schema).length === 0">No options.</p>
  </div>
</template>
<script setup>
defineProps({
  title: String,
  schema: Object,
});

const values = defineModel();
</script>
