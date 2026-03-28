import { StyleSheet } from 'react-native';
import { theme } from '../../theme';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface.transparent,
    borderColor: theme.colors.border.default,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: theme.spacings.md,
    height: 48,
  },
  icon: {
    marginRight: theme.spacings.sm,
  },
  input: {
    flex: 1,
    fontFamily: theme.typography.fontFamily.regular,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.primary.default,
  },
});
