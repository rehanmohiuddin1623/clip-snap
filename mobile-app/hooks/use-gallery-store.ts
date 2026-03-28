import { GALLERY_QUERY_KEY, type GalleryItem } from '@/constants/gallery';
import { apiClient } from '@/services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef } from 'react';

const STORAGE_KEY = 'clipsnap.gallery.v1';

type GalleryTaskLike = {
  id: string;
  style: string;
  status: string;
  resultUrl?: string;
};

const isFinalStatus = (status?: string) => {
  if (!status) return false;
  const normalized = status.toLowerCase();
  return ['success', 'completed', 'complete', 'failed', 'fail', 'error'].includes(normalized);
};

const normalizeStatusResponse = (data: any) => {
  const updates: Record<string, { status?: string; resultUrl?: string }> = {};

  if (!data) {
    return updates;
  }

  const list = Array.isArray(data?.tasks)
    ? data.tasks
    : Array.isArray(data?.results)
      ? data.results
      : Array.isArray(data)
        ? data
        : [];

  if (list.length > 0) {
    list.forEach((item: any) => {
      const id = item?.task_id ?? item?.taskId ?? item?.id;
      if (!id) return;
      updates[id] = {
        status: item?.status ?? item?.state,
        resultUrl: item?.result_img_url ?? item?.resultUrl,
      };
    });
    return updates;
  }

  if (typeof data === 'object') {
    Object.entries(data).forEach(([id, value]) => {
      if (!id || typeof value !== 'object' || value === null) return;
      const payload = value as any;
      updates[id] = {
        status: payload?.status ?? payload?.state,
        resultUrl: payload?.result_img_url ?? payload?.resultUrl,
      };
    });
  }

  return updates;
};

export function useGalleryStore() {
  const queryClient = useQueryClient();
  const hasHydrated = useRef(false);

  const galleryQuery = useQuery<GalleryItem[]>({
    queryKey: GALLERY_QUERY_KEY,
    queryFn: async () => [],
    initialData: [],
    staleTime: Infinity,
    enabled: false,
  });

  useEffect(() => {
    if (hasHydrated.current) return;
    hasHydrated.current = true;

    (async () => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      try {
        const stored = JSON.parse(raw) as GalleryItem[];
        if (stored.length > 0) {
          queryClient.setQueryData(GALLERY_QUERY_KEY, stored);
        }
      } catch {
        // ignore corrupted storage
      }
    })();
  }, [queryClient]);

  const items = galleryQuery.data ?? [];

  useEffect(() => {
    if (!hasHydrated.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items)).catch(() => {});
  }, [items]);

  const setItems = useCallback(
    (updater: GalleryItem[] | ((prev: GalleryItem[]) => GalleryItem[])) => {
      queryClient.setQueryData<GalleryItem[]>(GALLERY_QUERY_KEY, (prev) => {
        const next = typeof updater === 'function' ? updater(prev ?? []) : updater;
        return next;
      });
    },
    [queryClient]
  );

  const upsertTasks = useCallback(
    (tasks: GalleryTaskLike[]) => {
      if (tasks.length === 0) return;
      const now = new Date().toISOString();

      setItems((prev) => {
        const byId = new Map(prev.map((item) => [item.id, item]));

        tasks.forEach((task) => {
          const current = byId.get(task.id);
          byId.set(task.id, {
            id: task.id,
            style: task.style,
            status: task.status,
            resultUrl: task.resultUrl ?? current?.resultUrl,
            createdAt: current?.createdAt ?? now,
          });
        });

        return Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      });
    },
    [setItems]
  );

  const inProgressIds = useMemo(
    () => items.filter((item) => !isFinalStatus(item.status)).map((item) => item.id),
    [items]
  );

  const statusQuery = useQuery({
    queryKey: ['gallery-status', inProgressIds.join(',')],
    enabled: inProgressIds.length > 0,
    refetchInterval: inProgressIds.length > 0 ? 2500 : false,
    queryFn: async () => {
      const response = await apiClient.post('/api/status', {
        task_ids: inProgressIds,
      });
      return response.data;
    },
  });

  useEffect(() => {
    if (!statusQuery.data) return;
    const updates = normalizeStatusResponse(statusQuery.data);
    setItems((prev) =>
      prev.map((item) => {
        const update = updates[item.id];
        if (!update) return item;
        return {
          ...item,
          status: update.status ?? item.status,
          resultUrl: update.resultUrl ?? item.resultUrl,
        };
      })
    );
  }, [setItems, statusQuery.data]);

  return {
    items,
    upsertTasks,
  };
}
