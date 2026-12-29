<template>
  <PopoverRoot>
    <PopoverTrigger class="hover:cursor-pointer">
      <ColorSwatch
        :color="value"
        class="h-8 w-12 rounded-sm border border-current/30"
        :style="{ backgroundColor: 'var(--reka-color-swatch-color)' }"
      />
    </PopoverTrigger>
    <PopoverContent
      class="z-50 w-72 rounded-lg border border-current/30 bg-(--widgetBackgroundColor) p-4"
      :side-offset="8"
    >
      <div class="flex flex-col gap-4">
        <ColorAreaRoot
          v-slot="{ style }"
          :model-value="value"
          color-space="hsb"
          x-channel="saturation"
          y-channel="brightness"
          class="relative"
          @update:model-value="onValueUpdate"
        >
          <ColorAreaArea
            class="relative h-36 w-full overflow-hidden rounded-md"
            :style="style"
          >
            <ColorAreaThumb
              class="block h-4 w-4 rounded-full border-2 border-white shadow-md transition-transform hover:scale-110 hover:cursor-pointer"
            />
          </ColorAreaArea>
        </ColorAreaRoot>
        <ColorSliderRoot
          :model-value="value"
          channel="hue"
          color-space="hsb"
          class="relative flex h-4 w-full items-center"
          @update:model-value="onValueUpdate"
        >
          <ColorSliderTrack class="relative h-3.5 flex-1 rounded-full" />
          <ColorSliderThumb
            class="block h-4 w-4 rounded-full border-2 border-white shadow-md transition-transform hover:scale-110 hover:cursor-pointer"
          />
        </ColorSliderRoot>
        <div class="flex gap-2">
          <ColorFieldRoot
            :model-value="value"
            class="flex-2"
            @update:model-value="onValueUpdate"
          >
            <ColorFieldInput
              class="w-full rounded-md border border-current/30 px-2 py-1.5 text-sm"
              placeholder="#000000"
            />
          </ColorFieldRoot>
          <ColorFieldRoot
            :model-value="value"
            channel="red"
            color-space="rgb"
            class="flex-1"
            @update:model-value="onValueUpdate"
          >
            <ColorFieldInput
              class="w-full rounded-md border border-current/30 px-2 py-1.5 text-sm"
              placeholder="R"
            />
          </ColorFieldRoot>
          <ColorFieldRoot
            :model-value="value"
            channel="green"
            color-space="rgb"
            class="flex-1"
            @update:model-value="onValueUpdate"
          >
            <ColorFieldInput
              class="w-full rounded-md border border-current/30 px-2 py-1.5 text-sm"
              placeholder="G"
            />
          </ColorFieldRoot>
          <ColorFieldRoot
            :model-value="value"
            channel="blue"
            color-space="rgb"
            class="flex-1"
            @update:model-value="onValueUpdate"
          >
            <ColorFieldInput
              class="w-full rounded-md border border-current/30 px-2 py-1.5 text-sm"
              placeholder="B"
            />
          </ColorFieldRoot>
        </div>
        <slot />
      </div>
    </PopoverContent>
  </PopoverRoot>
</template>
<script setup>
const value = defineModel();

const onValueUpdate = (newValue) => {
  value.value = newValue;
};
</script>
