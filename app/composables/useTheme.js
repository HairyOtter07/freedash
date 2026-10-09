export const useTheme = () => {
  const theme = useCookie("theme", { default: () => ({}) });

  const resolved = resolveValues(THEME_SCHEMA, unwrapLegacy(theme.value));
  if (JSON.stringify(resolved) !== JSON.stringify(theme.value))
    theme.value = resolved;

  return theme;
};
