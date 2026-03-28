import { StyleSheet } from 'react-native';
import { theme } from '../../theme';

export const styles = StyleSheet.create({
  button: {
    paddingVertical: theme.spacings.md,
    paddingHorizontal: theme.spacings.xl,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
  },
  secondaryButton: {
    backgroundColor: theme.colors.secondary,
  },
  invertedButton: {
    backgroundColor: theme.colors.text.primary.default,
  },
  outlinedButton: {
    backgroundColor: theme.colors.surface.transparent,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  text: {
    fontFamily: theme.typography.fontFamily.semiBold,
    fontSize: theme.typography.fontSize.base,
  },
  primaryText: {
    color: theme.colors.surface.inverted, // from previous assumption
  },
  secondaryText: {
    color: theme.colors.text.primary.default,
  },
  invertedText: {
    color: theme.colors.surface.default,
  },
  outlinedText: {
    color: theme.colors.text.primary.default,
  },
});
