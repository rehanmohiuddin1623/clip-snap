import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Text } from '@/base/components';
import { theme } from '@/base/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export function StickyFooter() {
  return (
    <View style={styles.container}>
      <View style={styles.leftContent}>
        <Text.Heading style={styles.title}>Ready to Create</Text.Heading>
        <Text.Label style={styles.subtitle}>ANIME STYLE SELECTED</Text.Label>
      </View>
      <TouchableOpacity style={styles.button} activeOpacity={0.8}>
        <Text.Heading style={styles.buttonText}>Generate Asset</Text.Heading>
        <IconSymbol name="sparkles" size={18} color={theme.colors.surface.default} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 30,
    left: theme.spacings.md,
    right: theme.spacings.md,
    backgroundColor: theme.colors.surface.default,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacings.md,
    paddingHorizontal: theme.spacings.lg,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  leftContent: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    color: theme.colors.text.primary.default,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 10,
    fontFamily: theme.typography.fontFamily.bold,
    letterSpacing: 0.5,
    color: theme.colors.text.secondary,
  },
  button: {
    backgroundColor: theme.colors.surface.inverted,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacings.md,
    paddingHorizontal: theme.spacings.lg,
    borderRadius: 24,
    gap: 8,
  },
  buttonText: {
    color: theme.colors.surface.default,
    fontSize: 16,
  },
});
