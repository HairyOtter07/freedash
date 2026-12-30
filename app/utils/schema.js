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

export const defaultValue = (option) =>
  option.default ?? DEFAULT_VALUES[option.type](option);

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

export const WIDGET_THEME_KEYS = Object.keys(THEME_SCHEMA).filter(
  (key) => THEME_SCHEMA[key].widget,
);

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

// Converts the old `{ name, type, value }` storage format to plain values.
export const unwrapLegacy = (saved) => {
  if (!saved || typeof saved !== "object") return {};
  const values = {};
  for (const [key, item] of Object.entries(saved)) {
    values[key] =
      item && typeof item === "object" && "value" in item ? item.value : item;
  }
  return values;
};
