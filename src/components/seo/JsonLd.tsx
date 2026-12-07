import React from 'react';
import { escapeJsonLd } from '@/lib/security';

interface JsonLdProps {
  data: Record<string, unknown> | Array<Record<string, unknown>> | null | undefined;
  nonce?: string;
}

/**
 * Renders JSON-LD schema with strict character escaping
 * to prevent XSS breakout vulnerabilities (e.g. </script> injection)
 */
export function JsonLd({ data, nonce }: JsonLdProps) {
  if (!data) return null;

  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      dangerouslySetInnerHTML={{
        __html: escapeJsonLd(data),
      }}
    />
  );
}
