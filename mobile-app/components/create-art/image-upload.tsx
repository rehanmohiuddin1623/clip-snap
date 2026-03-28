import { Text } from '@/base/components';
import { theme } from '@/base/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image } from 'expo-image';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

type ImageUploadProps = {
  imageUri?: string | null;
  onPickImage: () => void;
  onClearImage?: () => void;
};

export function ImageUpload({ imageUri, onPickImage, onClearImage }: ImageUploadProps) {
  return (
    <View style={styles.container}>
      <Text.Heading style={styles.title}>Source Image</Text.Heading>
      <Text.Body style={styles.subtitle}>
        Upload the reference photo you want to transform into a high-fidelity clipart asset.
      </Text.Body>

      <TouchableOpacity style={styles.uploadBox} activeOpacity={0.7} onPress={onPickImage}>
        {imageUri ? (
          <View style={styles.previewWrapper}>
            <Image source={{ uri: imageUri }} style={styles.previewImage} contentFit="cover" transition={200} />
            <View style={styles.previewOverlay}>
              <Ionicons name="image-outline" size={18} color={theme.colors.surface.default} />
              <Text.Body style={styles.previewText}>Tap to change image</Text.Body>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.iconContainer}>
              <Ionicons name="cloud-upload-outline" size={24} color={theme.colors.surface.inverted} />
            </View>
            <Text.Heading style={styles.uploadTitle}>
              Click to upload or drag & drop
            </Text.Heading>
            <Text.Body style={styles.uploadSubtitle}>
              SVG, PNG, JPG or WEBP (MAX. 800x400px)
            </Text.Body>
          </>
        )}
      </TouchableOpacity>

      {imageUri && onClearImage ? (
        <TouchableOpacity onPress={onClearImage} style={styles.clearButton} activeOpacity={0.85}>
          <Ionicons name="close-circle-outline" size={16} color={theme.colors.text.secondary} />
          <Text.Body style={styles.clearText}>Remove image</Text.Body>
        </TouchableOpacity>
      ) : null}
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
  uploadBox: {
    borderWidth: 2,
    borderColor: theme.colors.border.default,
    borderStyle: 'dashed',
    borderRadius: 20,
    padding: theme.spacings.lg,
    alignItems: 'center',
    backgroundColor: theme.colors.surface.default,
    overflow: 'hidden',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24, // Consistent with xl spacing or custom circle
    backgroundColor: theme.colors.tertiaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacings.md,
  },
  uploadTitle: {
    fontSize: 16,
    marginBottom: theme.spacings.xs,
    color: theme.colors.text.primary.default,
    textAlign: 'center',
  },
  uploadSubtitle: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  previewWrapper: {
    width: '100%',
    alignItems: 'center',
    gap: theme.spacings.sm,
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: 16,
  },
  previewOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.surface.inverted,
    paddingHorizontal: theme.spacings.md,
    paddingVertical: theme.spacings.xs,
    borderRadius: 999,
  },
  previewText: {
    color: theme.colors.surface.default,
    fontSize: 12,
  },
  clearButton: {
    marginTop: theme.spacings.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clearText: {
    color: theme.colors.text.secondary,
    fontSize: 12,
  },
});
