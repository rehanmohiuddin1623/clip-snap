import { Text } from '@/base/components';
import { theme } from '@/base/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image } from 'expo-image';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

export const STYLE_OPTIONS = [
  { id: 'cartoon', label: 'Cartoon', image: require('../../assets/images/art-options/cartoon.png') },
  { id: 'flat', label: 'Flat', image: require('../../assets/images/art-options/flat-vector.png') },
  { id: 'anime', label: 'Anime', image: require('../../assets/images/art-options/anime.png') },
  { id: 'pixel', label: 'Pixel Art', image: require('../../assets/images/art-options/pixel-art.png') },
  { id: 'sketch', label: 'Sketch', image: require('../../assets/images/art-options/sketch.png') },
  { id: 'other', label: 'Other', image: require('../../assets/images/art-options/flat-vector.png') },
];

type StyleSelectorProps = {
  selectedStyles: string[];
  onToggleStyle: (styleId: string) => void;
  onGenerate: () => void;
  isGenerating?: boolean;
  isDisabled?: boolean;
};

export function StyleSelector({
  selectedStyles = [],
  onToggleStyle,
  onGenerate,
  isGenerating,
  isDisabled,
}: StyleSelectorProps) {
  return (
    <View style={styles.container}>
      <Text.Heading style={styles.title}>Visual Styles</Text.Heading>
      <Text.Body style={styles.subtitle}>
        Tap one or more styles to guide the output.
      </Text.Body>

      <View style={styles.grid}>
        {STYLE_OPTIONS.map((style) => {
          const isSelected = selectedStyles.includes(style.id);
          return (
            <TouchableOpacity
              key={style.id}
              style={[styles.tile, isSelected && styles.tileSelected]}
              onPress={() => onToggleStyle(style.id)}
              activeOpacity={0.85}
            >
              <View style={styles.imageContainer}>
                <Image source={style.image} style={styles.image} contentFit="cover" transition={200} />
                {isSelected && (
                  <View style={styles.checkmarkBadge}>
                    <Ionicons name="checkmark" size={16} color={theme.colors.surface.default} />
                  </View>
                )}
              </View>
              <Text.Label style={styles.label}>{style.label}</Text.Label>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.selectionRow}>
        <Ionicons name="layers-outline" size={14} color={theme.colors.text.secondary} />
        <Text.Body style={styles.selectionText}>
          {selectedStyles.length} selected
        </Text.Body>
      </View>

      <View style={styles.ctaContainer}>
        <TouchableOpacity
          style={[styles.ctaButton, (isDisabled || isGenerating) && styles.ctaDisabled]}
          onPress={onGenerate}
          disabled={isDisabled || isGenerating}
          activeOpacity={0.85}
        >
          <Text.Heading style={styles.ctaText}>
            {isGenerating ? 'Generating...' : 'Generate Asset'}
          </Text.Heading>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacings.xl,
  },
  title: {
    fontSize: 22,
    marginBottom: theme.spacings.sm,
    color: theme.colors.text.primary.default,
  },
  subtitle: {
    color: theme.colors.text.secondary,
    marginBottom: theme.spacings.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  tile: {
    width: '31%',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    padding: theme.spacings.xs,
    backgroundColor: theme.colors.surface.default,
    alignItems: 'center',
  },
  tileSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.secondaryLight,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: theme.colors.primaryLight,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 6,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  checkmarkBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.surface.inverted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.surface.default,
  },
  label: {
    fontSize: 11,
    fontFamily: theme.typography.fontFamily.semiBold,
    color: theme.colors.text.primary.default,
  },
  selectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: theme.spacings.sm,
  },
  selectionText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  ctaContainer: {
    marginTop: theme.spacings.lg,
  },
  ctaButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    paddingVertical: theme.spacings.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaDisabled: {
    opacity: 0.6,
  },
  ctaText: {
    color: theme.colors.surface.inverted,
    fontSize: 16,
  },
});
