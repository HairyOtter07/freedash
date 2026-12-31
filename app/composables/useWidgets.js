const STORAGE_KEY = "freedash";
const STORAGE_VERSION = 1;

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

// The dashboard's widgets, loaded from localStorage and saved on every change
export const useWidgets = () => {
  const widgets = ref([]);

  onMounted(() => {
    widgets.value = loadWidgets();

    watchEffect(() => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ version: STORAGE_VERSION, widgets: widgets.value }),
      );
    });
  });

  return widgets;
};
