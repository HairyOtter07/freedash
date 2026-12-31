<template>
  <div class="flex flex-col gap-2 p-2">
    <h1 class="text-2xl">{{ title }}</h1>
    <hr class="border-t-2 border-(--borderColor)" />
    <ConfigItem
      v-for="(item, key) in configSchema"
      :key="key"
      :name="item.name"
      :type="item.type"
      :inputProps="item.inputProps"
      v-model="values[key]"
    />
    <p v-if="Object.keys(configSchema).length === 0">No options.</p>
  </div>
</template>
<script setup>
const props = defineProps({
  title: String,
  schema: Object,
});

const configSchema = computed(() =>
  Object.fromEntries(
    Object.entries(props.schema).filter((entry) => !entry[1].hidden),
  ),
);

const values = defineModel();
</script>
