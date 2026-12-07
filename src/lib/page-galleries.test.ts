import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addPageGalleryImages,
  createPageKey,
  movePageGalleryImage,
  removePageGalleryImage,
  replacePageGalleryImage,
} from './page-galleries';

test('page gallery helpers preserve order and do not mutate the source collection', () => {
  const current = ['one.webp', 'two.webp'];

  assert.deepEqual(addPageGalleryImages(current, ['two.webp', 'three.webp']), [
    'one.webp',
    'two.webp',
    'three.webp',
  ]);
  assert.deepEqual(removePageGalleryImage(current, 0), ['two.webp']);
  assert.deepEqual(movePageGalleryImage(current, 0, 1), ['two.webp', 'one.webp']);
  assert.deepEqual(current, ['one.webp', 'two.webp']);
});

test('replacing a page image rejects duplicates and keeps the selected order', () => {
  const current = ['one.webp', 'two.webp', 'three.webp'];

  assert.deepEqual(replacePageGalleryImage(current, 1, 'four.webp'), [
    'one.webp',
    'four.webp',
    'three.webp',
  ]);
  assert.equal(replacePageGalleryImage(current, 1, 'three.webp'), null);
});

test('custom page names produce stable URL-safe keys', () => {
  assert.equal(createPageKey('Photo Retouching & Editing'), 'photo-retouching-editing');
});
