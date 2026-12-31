<template>
  <Modal>
    <div
      class="relative flex w-full max-w-2xl flex-col gap-4 rounded-xl border-2 border-(--borderColor) bg-(--widgetBackgroundColor) p-4 text-(--textColor)"
    >
      <h1 class="text-2xl">Add Widget</h1>
      <hr class="border-t-2 border-(--borderColor)" />
      <Icon
        icon="material-symbols:close-rounded"
        class="absolute top-0 right-0 z-10 h-5 w-5 translate-x-1/2 -translate-y-1/2 rounded-full bg-(--cornerBackgroundColor) p-px text-(--cornerIconColor) hover:cursor-pointer"
        @click="onCloseClick"
      />
      <div class="flex flex-row justify-between">
        <p>Widget Type</p>
        <InputDropdown v-model="value" :options="options" />
      </div>
      <div v-if="value" class="flex flex-row justify-between">
        <p>{{ WIDGET_MAP[value].description }}</p>
        <button
          class="rounded-lg border border-(--borderColor) px-2 py-1 hover:cursor-pointer hover:bg-highlight-(--widgetBackgroundColor)"
          @click="onConfirmClick"
        >
          Confirm
        </button>
      </div>
    </div>
  </Modal>
</template>
<script setup>
import { Icon } from "@iconify/vue";

const emit = defineEmits(["close", "select"]);

const onCloseClick = (event) => {
  emit("close");
};

const onConfirmClick = (event) => {
  emit("close");
  emit("select", value.value);
};

const value = ref("");
const options = Object.entries(WIDGET_MAP).map(([key, { name }]) => ({
  key,
  name,
}));
</script>
