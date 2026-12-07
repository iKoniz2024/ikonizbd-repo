import assert from 'node:assert/strict';
import test from 'node:test';
import { rewriteDocumentMediaReferences } from './media';

test('detaching references clears image fields and removes image-only array entries', () => {
  const document = {
    hero: { heroImage: '/api/media/old.webp', altText: 'Studio work' },
    gallery: ['/api/media/old.webp', '/api/media/keep.webp'],
    pages: {
      '/case.with.dot': { ogImage: 'https://cdn.example.com/api/media/old.webp?w=640&q=80' },
    },
  };

  const { updates, referenceCount } = rewriteDocumentMediaReferences(
    document,
    new Set(['old.webp'])
  );

  assert.equal(referenceCount, 3);
  assert.deepEqual(updates, {
    hero: { heroImage: '', altText: 'Studio work' },
    gallery: ['/api/media/keep.webp'],
    pages: {
      '/case.with.dot': { ogImage: '' },
    },
  });
  assert.equal(document.hero.heroImage, '/api/media/old.webp');
});

test('replacing references preserves URL query parameters and unrelated array entries', () => {
  const document = {
    hero: 'https://cdn.example.com/api/media/old.webp?w=640&q=80',
    avatar: 'legacy-gridfs-id',
    gallery: ['/api/media/old.webp', '/api/media/keep.webp'],
  };

  const { updates, referenceCount } = rewriteDocumentMediaReferences(
    document,
    new Set(['old.webp', 'legacy-gridfs-id']),
    'new.webp'
  );

  assert.equal(referenceCount, 3);
  assert.deepEqual(updates, {
    hero: 'https://cdn.example.com/api/media/new.webp?w=640&q=80',
    avatar: 'new.webp',
    gallery: ['/api/media/new.webp', '/api/media/keep.webp'],
  });
});
