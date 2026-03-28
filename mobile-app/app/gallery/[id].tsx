import { Text } from '@/base/components';
import { theme } from '@/base/theme';
import { useGalleryStore } from '@/hooks/use-gallery-store';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

const SkeletonBox = ({ style }: { style?: object }) => {
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return <Animated.View style={[styles.skeleton, style, { opacity }]} />;
};

export default function GalleryPreviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const { items } = useGalleryStore();
  const item = items.find((entry) => entry.id === id);

  const handleShare = async () => {
    if (!item?.resultUrl) return;
    try {
      await Share.share({
        url: item.resultUrl,
        message: `ClipSnap ${item.style}`,
      });
    } catch (error) {
      // no-op
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.85}>
          <Ionicons name="chevron-back" size={20} color={theme.colors.text.primary.default} />
          <Text.Label style={styles.backText}>Back</Text.Label>
        </TouchableOpacity>
        <Text.Heading style={styles.title}>Preview</Text.Heading>
        <TouchableOpacity onPress={handleShare} style={styles.shareButton} activeOpacity={0.85}>
          <Ionicons name="share-outline" size={18} color={theme.colors.surface.default} />
          <Text.Label style={styles.shareButtonText}>Share</Text.Label>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.imageFrame}>
          {!item?.resultUrl ? (
            <View style={styles.emptyFrame}>
              <SkeletonBox style={styles.imageSkeleton} />
              <Text.Body style={styles.emptyText}>Image is still processing.</Text.Body>
            </View>
          ) : (
            <>
              {isLoading && <SkeletonBox style={styles.imageSkeleton} />}
              <Image
                source={{ uri: item.resultUrl }}
                style={styles.image}
                resizeMode="cover"
                onLoadEnd={() => setIsLoading(false)}
              />
            </>
          )}
        </View>

        <View style={styles.metaCard}>
          <Text.Label style={styles.metaLabel}>Style</Text.Label>
          <Text.Heading style={styles.metaValue}>{item?.style ?? 'Unknown'}</Text.Heading>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface.default,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 56,
    paddingBottom: theme.spacings.md,
    paddingHorizontal: theme.spacings.md,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backText: {
    color: theme.colors.text.primary.default,
    fontSize: 12,
  },
  title: {
    fontSize: 18,
    color: theme.colors.text.primary.default,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.surface.inverted,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  shareButtonText: {
    color: theme.colors.surface.default,
    fontSize: 11,
  },
  scrollContent: {
    paddingHorizontal: theme.spacings.md,
    paddingBottom: theme.spacings.xl,
  },
  imageFrame: {
    width: '100%',
    height: 360,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    marginBottom: theme.spacings.lg,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageSkeleton: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: 20,
  },
  skeleton: {
    backgroundColor: '#E2E8F0',
  },
  emptyFrame: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  emptyText: {
    color: theme.colors.text.secondary,
    fontSize: 12,
  },
  metaCard: {
    backgroundColor: theme.colors.surface.default,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    borderRadius: 16,
    padding: theme.spacings.md,
  },
  metaLabel: {
    fontSize: 11,
    color: theme.colors.text.secondary,
  },
  metaValue: {
    fontSize: 18,
    color: theme.colors.text.primary.default,
    marginTop: 4,
  },
});
