'use client';

import React from 'react';
import Image from 'next/image';

interface MarqueeImage {
  id: string;
  src: string;
  alt: string;
  aspect?: string;
}

const COLUMN_1: MarqueeImage[] = [
  {
    id: 'col1-1',
    src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=700&q=85',
    alt: 'SaaS Analytics & Web Dashboard Interface',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'col1-2',
    src: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85',
    alt: 'Commercial E-Commerce Product Media',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'col1-3',
    src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=700&q=85',
    alt: '3D CGI Geometric Motion Visual',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'col1-4',
    src: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=700&q=85',
    alt: 'Luxury Packaging & Brand Visual',
    aspect: 'aspect-[4/3]',
  },
];

const COLUMN_2: MarqueeImage[] = [
  {
    id: 'col2-1',
    src: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=700&q=85',
    alt: 'Digital Product UI/UX Design System',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'col2-2',
    src: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85',
    alt: 'High-Precision Commercial Product Media',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'col2-3',
    src: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=700&q=85',
    alt: 'Web Application Code & Architecture',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'col2-4',
    src: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=700&q=85',
    alt: 'Luxury Jewelry Craftsmanship & Media',
    aspect: 'aspect-[4/3]',
  },
];

const COLUMN_3: MarqueeImage[] = [
  {
    id: 'col3-1',
    src: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=700&q=85',
    alt: '3D Futuristic CGI Environment Render',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'col3-2',
    src: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=700&q=85',
    alt: 'Mobile Application User Experience Design',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'col3-3',
    src: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=700&q=85',
    alt: 'Digital Performance & Growth Engineering',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'col3-4',
    src: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=700&q=85',
    alt: 'High-Impact Brand Visual Asset',
    aspect: 'aspect-[4/3]',
  },
];

const COLUMN_4: MarqueeImage[] = [
  {
    id: 'col4-1',
    src: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=700&q=85',
    alt: 'High-Fashion Editorial Retouching',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'col4-2',
    src: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=85',
    alt: 'Commercial Fashion & Creative Direction',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'col4-3',
    src: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=700&q=85',
    alt: 'Digital Product Showcase & 3D Assets',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'col4-4',
    src: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=700&q=85',
    alt: 'Premium Cosmetics Brand Visual',
    aspect: 'aspect-[4/3]',
  },
];

const COLUMN_5: MarqueeImage[] = [
  {
    id: 'col5-1',
    src: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=700&q=85',
    alt: 'Interactive Web Prototype & Experience',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'col5-2',
    src: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=85',
    alt: 'High-Tech Watch Engineering & CGI Polish',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'col5-3',
    src: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85',
    alt: 'Consumer Electronics Digital Media Asset',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'col5-4',
    src: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=85',
    alt: 'Creative Editorial Digital Production',
    aspect: 'aspect-[4/3]',
  },
];

function MarqueeColumn({
  images,
  animationClass,
}: {
  images: MarqueeImage[];
  animationClass: string;
}) {
  // Seamless loop by duplicating items
  const duplicated = [...images, ...images];

  return (
    <div className="flex-1 overflow-hidden h-full relative">
      <div className={`flex flex-col gap-4 sm:gap-5 ${animationClass} will-change-transform`}>
        {duplicated.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            className={`relative w-full ${item.aspect || 'aspect-[3/4]'} rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-slate-900 flex-shrink-0 transition-transform duration-500 hover:scale-[1.02]`}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes="(max-width: 768px) 50vw, 20vw"
              className="object-cover object-center filter brightness-100 contrast-[1.04] saturate-[1.1]"
              loading="eager"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeroVerticalMarquee() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      {/* 5-Column High-Visibility Grid with Alternating Up/Down Vertical Infinite Auto-Movement */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4 md:gap-5 h-[200%] -top-[50%] relative opacity-95">
        <MarqueeColumn images={COLUMN_1} animationClass="animate-marquee-col-up-1" />
        <MarqueeColumn images={COLUMN_2} animationClass="animate-marquee-col-down-1" />
        <MarqueeColumn images={COLUMN_3} animationClass="animate-marquee-col-up-2" />
        <div className="hidden sm:block flex-1 h-full">
          <MarqueeColumn images={COLUMN_4} animationClass="animate-marquee-col-down-2" />
        </div>
        <div className="hidden lg:block flex-1 h-full">
          <MarqueeColumn images={COLUMN_5} animationClass="animate-marquee-col-up-3" />
        </div>
      </div>

      {/* Subtle Targeted Dark Overlays so Headline Remains Legible while Images are Fully Clear */}
      <div className="absolute inset-0 bg-slate-950/40 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(2,6,23,0.65)_0%,rgba(2,6,23,0.3)_48%,rgba(2,6,23,0.68)_100%)] pointer-events-none" />

      {/* Top and Bottom Smooth Atmospheric Fades */}
      <div className="absolute inset-x-0 top-0 h-28 sm:h-36 bg-gradient-to-b from-slate-950 via-slate-950/75 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-28 sm:h-36 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent pointer-events-none" />
    </div>
  );
}
