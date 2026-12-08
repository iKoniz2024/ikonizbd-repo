import React from 'react';
import Image from 'next/image';
import type { PageGalleryImage } from '@/lib/page-galleries';
import { HomeGalleryOverlay } from '@/components/sections/HomeGalleryOverlay';
import { HomeGalleryParallax } from '@/components/sections/HomeGalleryParallax';

function buildColumnImages(images: PageGalleryImage[], colIndex: number, minItems = 4): PageGalleryImage[] {
  if (images.length === 0) return [];
  const picked: PageGalleryImage[] = [];
  for (let i = colIndex; i < images.length; i += 5) {
    picked.push(images[i]);
  }
  const pool = picked.length > 0 ? picked : images;
  const filled: PageGalleryImage[] = [];
  let cursor = 0;
  while (filled.length < minItems) {
    filled.push(pool[cursor % pool.length]);
    cursor += 1;
  }
  return filled;
}

const ASPECT_PATTERNS = [
  ['aspect-[3/4]', 'aspect-[4/5]', 'aspect-square', 'aspect-[3/4]'],
  ['aspect-[4/5]', 'aspect-[3/4]', 'aspect-[4/5]', 'aspect-square'],
  ['aspect-square', 'aspect-[3/4]', 'aspect-[4/5]', 'aspect-[3/4]'],
  ['aspect-[3/4]', 'aspect-square', 'aspect-[3/4]', 'aspect-[4/5]'],
  ['aspect-[4/5]', 'aspect-[3/4]', 'aspect-square', 'aspect-[4/5]'],
];

export function HomeAnimatedGallery({
  images,
}: {
  images: PageGalleryImage[];
}) {
  if (!images || images.length === 0) {
    return null;
  }

  const columns = [0, 1, 2, 3, 4].map((colIdx) => ({
    colIdx,
    // Columns 1, 3, 5 (indices 0, 2, 4) move upward; Columns 2, 4 (indices 1, 3) move downward faster
    direction: colIdx % 2 === 0 ? 'up' : 'down',
    items: buildColumnImages(images, colIdx, 4),
  }));

  return (
    <HomeGalleryParallax
      background={
        <div className="absolute inset-0 grid grid-cols-3 sm:grid-cols-5 gap-2.5 sm:gap-3.5 lg:gap-4 px-2.5 sm:px-4">
          {columns.map(({ colIdx, direction, items }) => {
            const visibilityClass = colIdx >= 3 ? 'hidden sm:block' : 'block';
            const animClass =
              direction === 'up' ? 'animate-gallery-up' : 'animate-gallery-down-fast';
            const loopedItems = [...items, ...items];

            return (
              <div
                key={`gallery-col-${colIdx}`}
                className={`${visibilityClass} relative h-full overflow-hidden`}
              >
                <div className={`flex flex-col will-change-transform ${animClass}`}>
                  {loopedItems.map((img, itemIdx) => {
                    const aspectClass =
                      ASPECT_PATTERNS[colIdx][itemIdx % ASPECT_PATTERNS[colIdx].length];
                    return (
                      <div
                        key={`${colIdx}-${itemIdx}-${img.filename}`}
                        className={`relative w-full ${aspectClass} mb-2.5 sm:mb-3.5 lg:mb-4 rounded-xl sm:rounded-2xl overflow-hidden bg-slate-900 shrink-0 shadow-md`}
                      >
                        <Image
                          src={img.url}
                          alt={img.title || 'Studio showcase'}
                          fill
                          loading={itemIdx < items.length ? 'eager' : undefined}
                          priority={colIdx === 0 && itemIdx === 0}
                          sizes="(max-width: 640px) 34vw, 20vw"
                          unoptimized={img.url.startsWith('/api/media')}
                          className="object-cover"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      }
      overlay={<HomeGalleryOverlay />}
    />
  );
}
