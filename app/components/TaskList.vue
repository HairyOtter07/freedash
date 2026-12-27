<template>
  <div class="relative h-full w-full">
    <div
      ref="list"
      class="flex h-full w-full flex-col items-center gap-0 overflow-y-auto rounded-xl"
    >
      <div
        v-for="item in options.tasks"
        :key="item.id"
        class="flex w-full flex-row items-center justify-between gap-2 p-4 not-last:border-b hover:bg-[color-mix(in_srgb,var(--widgetBackgroundColor),contrast-color(var(--widgetBackgroundColor))_15%)]"
      >
        <TextInput
          v-model="item.value.title"
          placeholder="New task"
          class="min-w-0 flex-1"
          :class="item.value.done ? 'line-through' : ''"
        />
        <div class="flex flex-row gap-1">
          <input
            type="checkbox"
            class="hover:cursor-pointer"
            v-model="item.value.done"
          />
          <button
            class="hover:cursor-pointer"
            @click="() => onDeleteTask(item.id)"
          >
            <Icon icon="material-symbols:delete-outline-rounded" />
          </button>
        </div>
      </div>
      <button
        class="my-3 flex flex-row items-center gap-0 rounded-full bg-(--cornerBackgroundColor) px-2 py-0.5 text-(--cornerIconColor) hover:cursor-pointer"
        @click="onAddTask"
      >
        <Icon
          icon="material-symbols:add-rounded"
          class="h-5 w-5 text-(--cornerIconColor)"
        />
        add task
      </button>
    </div>
    <ConfigDialog
      is-widget
      v-if="isConfigOpen"
      @close="onConfigClose"
      @delete="onDelete"
    >
      <ConfigSection title="Task List" :schema="schema" v-model="options" />
      <slot />
    </ConfigDialog>
  </div>
</template>
<script setup>
import { Icon } from "@iconify/vue";
const props = defineProps({
  schema: Object,
  isConfigOpen: Boolean,
  onConfigClose: Function,
  onDelete: Function,
});

const list = ref(null);

const onAddTask = async () => {
  options.value.tasks.push({
    id: crypto.randomUUID(),
    value: defaultValue(props.schema.tasks.item),
  });
  await nextTick();
  [...list.value.querySelectorAll("input:not([type=checkbox])")]
    .at(-1)
    ?.focus();
};

const onDeleteTask = (id) => {
  options.value.tasks.splice(
    options.value.tasks.findIndex((el) => el.id === id),
    1,
  );
};

const options = defineModel();
</script>
