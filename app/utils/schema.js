export const DEFAULT_VALUES = {
  Text: () => "",
  Date: () => {
    var now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  },
  Color: () => "#000000",
  Checkbox: () => false,
  List: () => [], // contains elements of shape { id, value }
  Group: (option) => resolveValues(option.fields),
  Dropdown: () => "",
};

export const defaultValue = (option) => {
  if (typeof option.default === "function") return option.default();
  return option.default ?? DEFAULT_VALUES[option.type](option);
};

// `widget: true` marks keys that individual widgets can override
export const THEME_SCHEMA = {
  backgroundColor: {
    name: "Background Color",
    type: "Color",
    default: "#18181b",
  },
  widgetBackgroundColor: {
    name: "Widget Background Color",
    type: "Color",
    default: "#3f3f46",
    widget: true,
  },
  textColor: {
    name: "Text Color",
    type: "Color",
    default: "#ffffff",
    widget: true,
  },
  borderColor: {
    name: "Border Color",
    type: "Color",
    default: "#3f3f46",
    widget: true,
  },
  cornerBackgroundColor: {
    name: "Corner Button Background Color",
    type: "Color",
    default: "#ffffff",
    widget: true,
  },
  cornerIconColor: {
    name: "Corner Button Icon Color",
    type: "Color",
    default: "#000000",
    widget: true,
  },
};

// Note that an unset color falls back to the global theme
export const WIDGET_THEME_SCHEMA = Object.fromEntries(
  Object.entries(THEME_SCHEMA)
    .filter(([, option]) => option.widget)
    .map(([key, { name }]) => [
      key,
      { name, type: "ThemeColor", inputProps: { themeKey: key } },
    ]),
);

export const WIDGET_THEME_KEYS = Object.keys(WIDGET_THEME_SCHEMA);

// Builds a complete values object from a schema: saved values are kept,
// missing keys get their default, and keys no longer in the schema are dropped.
export const resolveValues = (schema, saved = {}) => {
  const values = {};
  for (const [key, option] of Object.entries(schema)) {
    if (saved && key in saved) values[key] = saved[key];
    else values[key] = defaultValue(option);
  }
  return values;
};
