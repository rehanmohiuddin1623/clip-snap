import { Text } from '@/base/components';
import { theme } from '@/base/theme';
import React from 'react';
import { StyleSheet, View } from 'react-native';

interface HeaderProps {
  title: string;
}

function Header({ title }: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text.Heading style={styles.title}>{title}</Text.Heading>
      </View>
    </View>
  );
}

export default Header;

const styles = StyleSheet.create({
  container: {
    paddingTop: 60, // Adjust for status bar
    paddingBottom: theme.spacings.md,
    paddingHorizontal: theme.spacings.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface.default,
    textAlign:'center'
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacings.sm,
  },
  title: {
    color: theme.colors.text.secondary,
    fontSize: 20,
    fontStyle: 'normal',
    fontFamily: theme.typography.fontFamily.bold,
    fontFeatureSettings: 'rlig, calt',
    fontVariant: ['oldstyle-nums']
  },
});
