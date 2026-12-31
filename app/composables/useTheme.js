const STORAGE_KEY = "freedash-theme";

const loadTheme = () =>
  resolveValues(THEME_SCHEMA, JSON.parse(localStorage.getItem(STORAGE_KEY)));

// The global theme, shared by every component that calls this
export const useTheme = () => useState("theme", loadTheme);

// Applies the theme to the page and saves it on every change. Only call this once.
export const useThemeSync = () => {
  const theme = useTheme();

  watchEffect(() => {
    for (const key of Object.keys(THEME_SCHEMA)) {
      document.documentElement.style.setProperty(`--${key}`, theme.value[key]);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(theme.value));
  });
};
