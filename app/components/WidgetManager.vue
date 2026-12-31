<template>
  <div ref="grid" class="grid h-full w-full">
    <WidgetBase
      v-for="widget in widgets"
      :id="`widget-${widget.id}`"
      :key="widget.id"
      class="scroll-m-8"
      @configure="configWidgetId = widget.id"
      :style="`grid-column: ${widget.position.x} / span ${widget.position.width}; grid-row: ${widget.position.y} / span ${widget.position.height};`"
      :widget-id="widget.id"
      :widget-theme="widget.theme"
      @drag-start="onDragStart"
      @drag-end="onDragEnd"
    >
      <component
        :is="WIDGET_MAP[widget.type].component"
        v-model="widget.options"
        :schema="WIDGET_MAP[widget.type].options"
      />
      <ConfigDialog
        v-if="configWidgetId === widget.id"
        is-widget
        @close="configWidgetId = null"
        @delete="deleteWidget(widget)"
      >
        <ConfigSection
          :title="WIDGET_MAP[widget.type].name"
          :schema="WIDGET_MAP[widget.type].options"
          v-model="widget.options"
        />
        <ConfigSection
          title="Widget Appearance"
          :schema="WIDGET_THEME_SCHEMA"
          v-model="widget.theme"
        />
      </ConfigDialog>
    </WidgetBase>
    <WidgetShadow
      ref="shadow"
      class="z-40"
      :class="isDragging ? `` : `hidden`"
    />
    <div class="fixed right-3 bottom-3 z-40 flex flex-row gap-3">
      <Icon
        icon="material-symbols:settings-rounded"
        class="h-8 w-8 rounded-full bg-(--cornerBackgroundColor) p-px text-(--cornerIconColor) shadow-xl hover:cursor-pointer"
        @click="onThemeConfigClick"
      />
      <Icon
        icon="material-symbols:add-rounded"
        class="h-8 w-8 rounded-full bg-(--cornerBackgroundColor) p-px text-(--cornerIconColor) shadow-xl hover:cursor-pointer"
        @click="onAddClick"
      />
    </div>
    <ConfigDialog v-if="isThemeConfigOpen" @close="onThemeConfigClose">
      <ConfigSection title="Theme" :schema="THEME_SCHEMA" v-model="theme" />
    </ConfigDialog>
    <WidgetSelector
      v-if="isWidgetSelectorOpen"
      :widget-map="WIDGET_MAP"
      @select="onWidgetSelectorSelect"
      @close="onWidgetSelectorClose"
    />
  </div>
</template>
<script setup>
import { Icon } from "@iconify/vue";

const NUM_COLS = 8;
const GAP = 32;
const PADDING = 32;

const WIDGET_MAP = {
  Countdown: {
    name: "Countdown",
    description: "Displays a countdown to an event.",
    component: resolveComponent("Countdown"),
    options: {
      targetDate: { name: "Target Date", type: "Date" },
      event: { name: "Event", type: "Text" },
    },
    sizes: [[2, 2]],
  },
  TaskList: {
    name: "Task List",
    description: "Displays an editable list of tasks.",
    component: resolveComponent("TaskList"),
    options: {
      tasks: {
        name: "Tasks",
        type: "List",
        hidden: true,
        item: {
          type: "Group",
          fields: {
            title: { name: "Task", type: "Text" },
            done: { name: "Done", type: "Checkbox" },
          },
        },
      },
    },
    sizes: [[3, 3]],
  },
};

const STORAGE_KEY = "freedash";
const STORAGE_VERSION = 1;

const grid = ref(null);
const shadow = ref(null);
const configWidgetId = ref(null);

const widgets = ref([]);
const cellSize = ref(0);
const isDragging = ref(false);
const draggingWidget = ref({});
const draggingCoords = ref({});
const isThemeConfigOpen = ref(false);
const isWidgetSelectorOpen = ref(false);

const onThemeConfigClick = () => {
  isThemeConfigOpen.value = true;
};
const onThemeConfigClose = () => {
  isThemeConfigOpen.value = false;
};

const onAddClick = () => {
  isWidgetSelectorOpen.value = true;
};

const onWidgetSelectorSelect = async (type) => {
  const { options, sizes } = WIDGET_MAP[type];
  const id = widgets.value.length > 0 ? widgets.value.at(-1).id + 1 : 1;

  widgets.value.push({
    id,
    type,
    theme: {},
    options: resolveValues(options),
    position: findFreeSpot(...sizes[0]),
  });
  configWidgetId.value = id;

  await nextTick();
  document
    .getElementById(`widget-${id}`)
    .scrollIntoView({ behavior: "smooth", block: "nearest" });
};

const onWidgetSelectorClose = () => {
  isWidgetSelectorOpen.value = false;
};

const deleteWidget = (widget) => {
  const index = widgets.value.indexOf(widget);
  widgets.value.splice(index, 1);
};

const calcGridCoords = (x, y, width, height, maxX, maxY = Infinity) => {
  let gridX = 0;
  if (x < PADDING) gridX = 1;
  else if (x > maxX - PADDING - width * cellSize.value - (width - 1) * GAP)
    gridX = NUM_COLS + 1 - width;
  else gridX = Math.floor((x - PADDING) / (cellSize.value + GAP)) + 1;

  let gridY = 0;
  if (y < PADDING) gridY = 1;
  else if (y > maxY - PADDING - height * cellSize.value - (height - 1) * GAP)
    gridY = NUM_COLS;
  else gridY = Math.floor((y - PADDING) / (cellSize.value + GAP)) + 1;

  return { x: gridX, y: gridY };
};

let scrollInterval = null;
const checkEdgeScroll = (event) => {
  const SCROLL_SPEED = 8;
  const INTERVAL_DELAY = 16;

  if (event.clientY < 50) {
    if (!scrollInterval) {
      scrollInterval = setInterval(() => {
        window.scrollBy(0, -SCROLL_SPEED);
      }, INTERVAL_DELAY);
    }
  } else if (window.innerHeight - event.clientY < 50) {
    if (!scrollInterval) {
      scrollInterval = setInterval(() => {
        window.scrollBy(0, SCROLL_SPEED);
      }, INTERVAL_DELAY);
    }
  } else {
    clearInterval(scrollInterval);
    scrollInterval = null;
  }
};

const overlaps = (a, b) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

// ignoreId lets a widget being moved overlap its own current position
const isAreaFree = (area, ignoreId) =>
  !widgets.value.some(
    (widget) => widget.id !== ignoreId && overlaps(widget.position, area),
  );

// first free spot, searching left to right, then down
const findFreeSpot = (width, height) => {
  for (let y = 1; ; y++) {
    for (let x = 1; x <= NUM_COLS + 1 - width; x++) {
      const area = { x, y, width, height };
      if (isAreaFree(area)) return area;
    }
  }
};

const onDragStart = (id) => {
  draggingWidget.value = widgets.value.find((el) => el.id == id);
  draggingCoords.value = {
    x: draggingWidget.value.position.x,
    y: draggingWidget.value.position.y,
  };
  shadow.value.$el.style.gridColumn = `${draggingWidget.value.position.x} / span ${draggingWidget.value.position.width}`;
  shadow.value.$el.style.gridRow = `${draggingWidget.value.position.y} / span ${draggingWidget.value.position.height}`;

  isDragging.value = true;
  document.addEventListener("mousemove", onDragMove);
};

const onDragMove = (event) => {
  draggingCoords.value = calcGridCoords(
    event.pageX,
    event.pageY,
    draggingWidget.value.position.width,
    draggingWidget.value.position.height,
    window.innerWidth,
  );

  checkEdgeScroll(event);

  shadow.value.$el.style.gridColumn = `${draggingCoords.value.x} / span ${draggingWidget.value.position.width}`;
  shadow.value.$el.style.gridRow = `${draggingCoords.value.y} / span ${draggingWidget.value.position.height}`;
};

const onDragEnd = () => {
  document.removeEventListener("mousemove", onDragMove);
  clearInterval(scrollInterval);
  isDragging.value = false;

  const { id, position } = draggingWidget.value;
  const target = { ...position, ...draggingCoords.value };
  if (isAreaFree(target, id)) draggingWidget.value.position = target;
};

const debounce = (func, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => func.apply(this, args), delay);
  };
};

const calcRowHeight = (event) => {
  if (!grid.value) return;
  cellSize.value =
    (window.innerWidth - (2 * PADDING + (NUM_COLS - 1) * GAP)) / NUM_COLS;
  grid.value.style.gridAutoRows = `${cellSize.value}px`;
};

const debouncedCalcHeight = debounce(calcRowHeight, 50);

const normalizeWidget = (widget) => ({
  ...widget,
  options: resolveValues(WIDGET_MAP[widget.type].options, widget.options),
  theme: Object.fromEntries(
    Object.entries(widget.theme ?? {}).filter(([key]) =>
      WIDGET_THEME_KEYS.includes(key),
    ),
  ),
});

const loadWidgets = () => {
  const data = JSON.parse(localStorage.getItem(STORAGE_KEY));

  // widgets whose type no longer exists are dropped
  return (data?.widgets ?? [])
    .filter((widget) => WIDGET_MAP[widget.type])
    .map(normalizeWidget);
};

onMounted(() => {
  widgets.value = loadWidgets();

  grid.value.style.gridTemplateColumns = `repeat(${NUM_COLS}, minmax(0, 1fr))`;
  grid.value.style.gap = `${GAP}px`;
  grid.value.style.padding = `${PADDING}px`;
  calcRowHeight();
  window.addEventListener("resize", debouncedCalcHeight);

  watchEffect(() => {
    if (!process.client) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: STORAGE_VERSION, widgets: widgets.value }),
    );
  });
});

onUnmounted(() => {
  window.removeEventListener("resize", debouncedCalcHeight);
});

const theme = useTheme();

watchEffect(() => {
  if (!document) return;
  for (const key of Object.keys(THEME_SCHEMA)) {
    document.documentElement.style.setProperty(`--${key}`, theme.value[key]);
  }
});
</script>
