import Header from '@/app/common/components/header';
import { Text } from '@/base/components';
import { theme } from '@/base/theme';
import { ImageUpload } from '@/components/create-art/image-upload';
import { STYLE_OPTIONS, StyleSelector } from '@/components/create-art/style-selector';
import { useGalleryStore } from '@/hooks/use-gallery-store';
import { apiClient } from '@/services/api';
import { useMutation } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

type SelectedImage = {
  uri: string;
  name: string;
  type: string;
};

type TaskItem = {
  id: string;
  style: string;
  status: string;
  resultUrl?: string;
};

const showInProgressAlert = () => {
  Alert.alert(
    'Processing Started',
    'Your image is in progress and may take 3-5 minutes. Please check the Gallery tab for results.'
  );
};

const normalizeConvertResponse = (data: any, styles: string[]): TaskItem[] => {
  if (!data) return [];

  if (Array.isArray(data?.tasks)) {
    return data.tasks
      .map((task: any, index: number) => ({
        id: task?.task_id ?? task?.taskId ?? task?.id ?? task,
        style: task?.style ?? styles[index] ?? 'Style',
        status: task?.status ?? 'running',
        resultUrl: task?.result_img_url ?? task?.resultUrl,
      }))
      .filter((task: TaskItem) => Boolean(task.id));
  }

  if (Array.isArray(data?.task_ids)) {
    return data.task_ids
      .map((taskId: string, index: number) => ({
        id: taskId,
        style: styles[index] ?? 'Style',
        status: 'running',
      }))
      .filter((task: TaskItem) => Boolean(task.id));
  }

  if (Array.isArray(data)) {
    return data
      .map((task: any, index: number) => ({
        id: task?.task_id ?? task?.taskId ?? task?.id ?? task,
        style: task?.style ?? styles[index] ?? 'Style',
        status: task?.status ?? 'running',
        resultUrl: task?.result_img_url ?? task?.resultUrl,
      }))
      .filter((task: TaskItem) => Boolean(task.id));
  }

  if (data?.task_id || data?.taskId) {
    return [
      {
        id: data?.task_id ?? data?.taskId,
        style: styles[0] ?? 'Style',
        status: data?.status ?? 'running',
        resultUrl: data?.result_img_url ?? data?.resultUrl,
      },
    ];
  }

  return [];
};

export default function CreateArtScreen() {
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { upsertTasks } = useGalleryStore();

  const selectedStyleLabels = useMemo(
    () =>
      selectedStyles
        .map((styleId) => STYLE_OPTIONS.find((style) => style.id === styleId)?.label)
        .filter((label): label is string => Boolean(label)),
    [selectedStyles]
  );

  const convertMutation = useMutation({
    mutationFn: async ({ image, styles }: { image: SelectedImage; styles: string[] }) => {
      try {
        const formData = new FormData();
        formData.append('image', {
          uri: image.uri,
          name: image.name,
          type: image.type,
        } as any);
        formData.append('styles', JSON.stringify(styles));

        const response = await apiClient.post('/api/convert', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        return response.data;
      } catch (error) {
        console.log(error);
        throw error instanceof Error ? error : new Error('Unable to start conversion.');
      }
    },
    onMutate: () => {
      setErrorMessage(null);
    },
    onSuccess: (data, variables) => {
      const normalizedTasks = normalizeConvertResponse(data, variables.styles);
      if (normalizedTasks.length === 0) {
        setErrorMessage('No tasks returned from the server.');
        return;
      }
      upsertTasks(normalizedTasks);
      showInProgressAlert();
    },
    onError: (error) => {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to start conversion.');
    },
  });

  const handlePickImage = useCallback(async () => {
    setErrorMessage(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setErrorMessage('Permission to access photos is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.9,
    });

    if (result.canceled || result.assets.length === 0) {
      return;
    }

    const asset = result.assets[0];
    const uri = asset.uri;
    const name = asset.fileName ?? `upload-${Date.now()}.jpg`;
    const type = asset.mimeType ?? 'image/jpeg';

    setSelectedImage({ uri, name, type });
  }, []);

  const handleClearImage = useCallback(() => {
    setSelectedImage(null);
  }, []);

  const toggleStyle = useCallback((styleId: string) => {
    setSelectedStyles((prev) => {
      if (prev.includes(styleId)) {
        return prev.filter((id) => id !== styleId);
      }
      return [...prev, styleId];
    });
  }, []);

  const handleGenerate = useCallback(() => {
    if (!selectedImage || selectedStyleLabels.length === 0) {
      setErrorMessage('Select an image and at least one style.');
      return;
    }

    convertMutation.mutate({ image: selectedImage, styles: selectedStyleLabels });
  }, [convertMutation, selectedImage, selectedStyleLabels]);

  return (
    <View style={styles.container}>
      <Header title="ClipSnap" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ImageUpload
          imageUri={selectedImage?.uri}
          onPickImage={handlePickImage}
          onClearImage={handleClearImage}
        />
        <StyleSelector
          selectedStyles={selectedStyles}
          onToggleStyle={toggleStyle}
          onGenerate={handleGenerate}
          isGenerating={convertMutation.isPending}
          isDisabled={!selectedImage || selectedStyleLabels.length === 0}
        />

        {errorMessage ? (
          <View style={styles.errorCard}>
            <Text.Body style={styles.errorText}>{errorMessage}</Text.Body>
          </View>
        ) : null}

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
  errorCard: {
    marginTop: theme.spacings.sm,
    backgroundColor: theme.colors.status.dangerLight,
    padding: theme.spacings.md,
    borderRadius: 14,
  },
  errorText: {
    color: theme.colors.status.danger,
    fontSize: 13,
  },
});
