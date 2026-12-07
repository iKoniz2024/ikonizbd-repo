export interface PageGallery {
  pageKey: string;
  pageName: string;
  imageFilenames: string[];
  updatedAt?: string;
}

export interface PageGalleryImage {
  filename: string;
  url: string;
  title: string;
  contentType: string;
  width?: number;
  height?: number;
}

export const DEFAULT_PAGE_GALLERIES: PageGallery[] = [
  { pageKey: 'home', pageName: 'Home', imageFilenames: [] },
  { pageKey: 'about', pageName: 'About', imageFilenames: [] },
  { pageKey: 'services', pageName: 'Services', imageFilenames: [] },
  { pageKey: 'portfolio', pageName: 'Portfolio', imageFilenames: [] },
  { pageKey: 'contact', pageName: 'Contact', imageFilenames: [] },
];

export function createPageKey(pageName: string): string {
  return pageName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

export function addPageGalleryImages(current: string[], incoming: string[]): string[] {
  return Array.from(new Set([...current, ...incoming]));
}

export function removePageGalleryImage(current: string[], index: number): string[] {
  if (index < 0 || index >= current.length) return [...current];
  return current.filter((_, currentIndex) => currentIndex !== index);
}

export function replacePageGalleryImage(
  current: string[],
  index: number,
  replacement: string
): string[] | null {
  if (index < 0 || index >= current.length) return null;
  const existingIndex = current.indexOf(replacement);
  if (existingIndex !== -1 && existingIndex !== index) return null;
  const updated = [...current];
  updated[index] = replacement;
  return updated;
}

export function movePageGalleryImage(
  current: string[],
  index: number,
  direction: -1 | 1
): string[] {
  const targetIndex = index + direction;
  if (index < 0 || index >= current.length || targetIndex < 0 || targetIndex >= current.length) {
    return [...current];
  }
  const updated = [...current];
  [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
  return updated;
}
