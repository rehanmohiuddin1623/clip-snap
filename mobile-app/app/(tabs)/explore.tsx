import Header from '@/app/common/components/header';
import { Text } from '@/base/components';
import { theme } from '@/base/theme';
import { type GalleryItem } from '@/constants/gallery';
import { useGalleryStore } from '@/hooks/use-gallery-store';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

const TABS = ['All', 'Cartoon', 'Flat', 'Sketch', 'Other'] as const;

const getCategory = (style: string) => {
  const normalized = style.toLowerCase();
  if (normalized.includes('cartoon')) return 'Cartoon';
  if (normalized.includes('flat')) return 'Flat';
  if (normalized.includes('sketch') || normalized.includes('line')) return 'Sketch';
  return 'Other';
};

const isFinalStatus = (status?: string) => {
  if (!status) return false;
  const normalized = status.toLowerCase();
  return ['success', 'completed', 'complete', 'failed', 'fail', 'error'].includes(normalized);
};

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

const GalleryImage = ({
  uri,
  onPress,
}: {
  uri?: string;
  onPress: () => void;
}) => {
  const [isLoading, setIsLoading] = useState(true);

  if (!uri) {
    return (
      <View style={styles.placeholder}>
        <SkeletonBox style={styles.placeholderSkeleton} />
        <Text.Body style={styles.placeholderText}>Processing...</Text.Body>
      </View>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <View style={styles.imageWrapper}>
        {isLoading && <SkeletonBox style={styles.imageSkeleton} />}
        <Image
          source={{ uri }}
          style={styles.cardImage}
          resizeMode="cover"
          onLoadEnd={() => setIsLoading(false)}
        />
      </View>
    </TouchableOpacity>
  );
};

export default function ExploreScreen() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('All');
  const router = useRouter();
  const { items } = useGalleryStore();

  const categorized = useMemo(() => {
    return items.map((item) => ({
      ...item,
      category: getCategory(item.style),
    }));
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeTab === 'All') return categorized;
    return categorized.filter((item) => item.category === activeTab);
  }, [activeTab, categorized]);

  const inProgressItems = useMemo(
    () => filteredItems.filter((item) => !isFinalStatus(item.status)),
    [filteredItems]
  );

  const completedItems = useMemo(
    () => filteredItems.filter((item) => isFinalStatus(item.status) && item.resultUrl),
    [filteredItems]
  );

  const openPreview = useCallback(
    (item: GalleryItem) => {
      router.push(`/gallery/${item.id}`);
    },
    [router]
  );

  return (
    <View style={styles.container}>
      <Header title="Gallery" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text.Heading style={styles.title}>My Gallery</Text.Heading>
        <Text.Body style={styles.subtitle}>
          Browse saved outputs by style.
        </Text.Body>

        <View style={styles.tabsRow}>
          {TABS.map((tab) => {
            const isActive = tab === activeTab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, isActive && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.85}
              >
                <Text.Label style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                  {tab}
                </Text.Label>
              </TouchableOpacity>
            );
          })}
        </View>

        {inProgressItems.length > 0 ? (
          <View style={styles.section}>
            <Text.Heading style={styles.sectionTitle}>In Progress</Text.Heading>
            <View style={styles.grid}>
              {inProgressItems.map((item) => (
                <View key={item.id} style={styles.card}>
                  <GalleryImage uri={item.resultUrl} onPress={() => openPreview(item)} />
                  <Text.Label style={styles.cardTitle}>{item.style}</Text.Label>
                  <Text.Body style={styles.cardSubtitle}>Processing</Text.Body>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {completedItems.length > 0 ? (
          <View style={styles.section}>
            <Text.Heading style={styles.sectionTitle}>Completed</Text.Heading>
            <View style={styles.grid}>
              {completedItems.map((item) => (
                <View key={item.id} style={styles.card}>
                  <GalleryImage uri={item.resultUrl} onPress={() => openPreview(item)} />
                  <Text.Label style={styles.cardTitle}>{item.style}</Text.Label>
                  <Text.Body style={styles.cardSubtitle}>{item.category}</Text.Body>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text.Body style={styles.emptyText}>No completed images yet.</Text.Body>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface.default,
  },
  scrollContent: {
    padding: theme.spacings.md,
    paddingBottom: theme.spacings.xl,
  },
  title: {
    fontSize: 24,
    color: theme.colors.text.primary.default,
    marginBottom: 4,
  },
  subtitle: {
    color: theme.colors.text.secondary,
    marginBottom: theme.spacings.md,
  },
  tabsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: theme.spacings.lg,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: theme.colors.surface.default,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  tabActive: {
    backgroundColor: theme.colors.surface.inverted,
    borderColor: theme.colors.surface.inverted,
  },
  tabLabel: {
    fontSize: 12,
    color: theme.colors.text.primary.default,
  },
  tabLabelActive: {
    color: theme.colors.surface.default,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  section: {
    marginBottom: theme.spacings.lg,
  },
  sectionTitle: {
    fontSize: 18,
    color: theme.colors.text.primary.default,
    marginBottom: theme.spacings.md,
  },
  card: {
    width: '48%',
    backgroundColor: theme.colors.surface.default,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    padding: theme.spacings.sm,
  },
  cardImage: {
    width: '100%',
    height: 150,
    borderRadius: 12,
  },
  imageWrapper: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: theme.spacings.sm,
  },
  cardTitle: {
    fontSize: 13,
    color: theme.colors.text.primary.default,
  },
  cardSubtitle: {
    fontSize: 11,
    color: theme.colors.text.secondary,
  },
  skeleton: {
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
  },
  imageSkeleton: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  placeholder: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: theme.spacings.sm,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  placeholderSkeleton: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 12,
  },
  placeholderText: {
    fontSize: 11,
    color: theme.colors.text.secondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacings.lg,
  },
  emptyText: {
    color: theme.colors.text.secondary,
    fontSize: 12,
  },
});
