<template>
  <div ref="grid" class="grid h-full w-full">
    <DashboardWidgetFrame
      v-for="widget in widgets"
      :id="`widget-${widget.id}`"
      :key="widget.id"
      class="scroll-m-8"
      @configure="configWidgetId = widget.id"
      :widget-theme="widget.theme"
      :style="gridArea(widget.position)"
      @drag-start="dropArea = widget.position"
      @drag-move="(event) => onDragMove(widget, event)"
      @drag-end="onDragEnd(widget)"
    >
      <component
        v-if="WIDGET_MAP[widget.type]"
        :is="WIDGET_MAP[widget.type].component"
        v-model="widget.options"
        :schema="WIDGET_MAP[widget.type].options"
      />
      <DashboardMissingWidget v-else :type="widget.type" />
      <ConfigDialog
        v-if="configWidgetId === widget.id"
        is-widget
        @close="configWidgetId = null"
        @delete="deleteWidget(widget)"
      >
        <ConfigSection
          v-if="WIDGET_MAP[widget.type]"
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
    </DashboardWidgetFrame>
    <div
      v-if="dropArea"
      class="z-40 h-full w-full rounded-xl bg-black/10"
      :style="gridArea(dropArea)"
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
    <DashboardAddWidgetDialog
      v-if="isAddDialogOpen"
      :widget-map="WIDGET_MAP"
      @select="onAddDialogSelect"
      @close="onAddDialogClose"
    />
  </div>
</template>
<script setup>
import { Icon } from "@iconify/vue";
import dayjs from "dayjs";

const NUM_COLS = 8;
const GAP = 32;
const PADDING = 32;

const WIDGET_MAP = {
  Countdown: {
    name: "Countdown",
    description: "Displays a countdown to an event.",
    component: resolveComponent("WidgetCountdown"),
    options: {
      targetDate: {
        name: "Target Date",
        type: "Date",
        default: () => dayjs().add(1, "day").format("YYYY-MM-DDTHH:mm"),
      },
      event: { name: "Event", type: "Text" },
    },
    sizes: [[2, 2]],
  },
  TaskList: {
    name: "Task List",
    description: "Displays an editable list of tasks.",
    component: resolveComponent("WidgetTaskList"),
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
const configWidgetId = ref(null);

const widgets = ref([]);
const cellSize = ref(0);
const isThemeConfigOpen = ref(false);
const isAddDialogOpen = ref(false);
const dropArea = ref(null); // where the dragged widget would land

const onThemeConfigClick = () => {
  isThemeConfigOpen.value = true;
};
const onThemeConfigClose = () => {
  isThemeConfigOpen.value = false;
};

const onAddClick = () => {
  isAddDialogOpen.value = true;
};

const onAddDialogSelect = async (type) => {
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

const onAddDialogClose = () => {
  isAddDialogOpen.value = false;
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

const gridArea = ({ x, y, width, height }) => ({
  gridColumn: `${x} / span ${width}`,
  gridRow: `${y} / span ${height}`,
});

const onDragMove = (widget, event) => {
  const { width, height } = widget.position;
  const coords = calcGridCoords(
    event.pageX,
    event.pageY,
    width,
    height,
    window.innerWidth,
  );
  dropArea.value = { ...coords, width, height };

  checkEdgeScroll(event);
};

const onDragEnd = (widget) => {
  clearInterval(scrollInterval);
  scrollInterval = null;

  if (isAreaFree(dropArea.value, widget.id)) widget.position = dropArea.value;
  dropArea.value = null;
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

const normalizeWidget = (widget) => {
  // keep widgets of an unknown type as they are, so no data is lost
  if (!WIDGET_MAP[widget.type]) return widget;

  return {
    ...widget,
    options: resolveValues(WIDGET_MAP[widget.type].options, widget.options),
    theme: Object.fromEntries(
      Object.entries(widget.theme ?? {}).filter(([key]) =>
        WIDGET_THEME_KEYS.includes(key),
      ),
    ),
  };
};

const loadWidgets = () => {
  const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
  return (data?.widgets ?? []).map(normalizeWidget);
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
