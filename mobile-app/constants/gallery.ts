export type GalleryItem = {
  id: string;
  style: string;
  status: string;
  resultUrl?: string;
  createdAt: string;
};

export const GALLERY_QUERY_KEY = ['gallery-items'] as const;
