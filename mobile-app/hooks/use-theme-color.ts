import { theme } from '@/base/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: 'text' | 'background' | 'tint' | 'icon' | 'tabIconDefault' | 'tabIconSelected'
) {
  // Since we use a single custom theme instead of distinct light/dark schemes
  // we map the old color names to the new base theme colors to prevent runtime crashes 
  // in existing components that rely on useThemeColor hook.
  
  const customColorMap: Record<string, string> = {
    text: theme.colors.text.primary.default,
    background: theme.colors.surface.default,
    tint: theme.colors.brand,
    icon: theme.colors.text.secondary,
    tabIconDefault: theme.colors.text.secondary,
    tabIconSelected: theme.colors.brand,
  };

  return customColorMap[colorName] || theme.colors.text.primary.default;
}
