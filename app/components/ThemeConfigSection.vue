<template>
  <div class="flex flex-col gap-2 p-2">
    <h1 class="text-2xl">{{ title }}</h1>
    <hr class="border-t-2 border-(--borderColor)" />
    <ThemeConfigItem
      v-if="props.isWidget"
      v-for="option in WIDGET_THEME_KEYS"
      :option-key="option"
      v-model="theme"
    />
    <ConfigItem
      v-else
      v-for="(item, option) in THEME_SCHEMA"
      :name="item.name"
      :type="item.type"
      v-model="globalTheme[option]"
    />
  </div>
</template>
<script setup>
const props = defineProps({
  title: String,
  isWidget: Boolean,
});

const globalTheme = useTheme();

const theme = defineModel();
</script>
