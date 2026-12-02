import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { BAND_SCHEMA, pageUrl } from './seo';

test('510 is identified as a metal band', () => {
  assert.equal(BAND_SCHEMA['@type'], 'MusicGroup');
  assert.equal(BAND_SCHEMA.name, '510');
  assert.equal(BAND_SCHEMA.genre, 'Metal');
});

test('510 is identified with Bandung, Indonesia', () => {
  assert.equal(BAND_SCHEMA.foundingLocation.name, 'Bandung');
  assert.equal(BAND_SCHEMA.foundingLocation.containedInPlace.name, 'Indonesia');
});

test('public page identities reference their own published URLs', () => {
  assert.equal(pageUrl('/'), 'https://cult-after-dark.lovable.app/');
  assert.equal(pageUrl('/shop-all'), 'https://cult-after-dark.lovable.app/shop-all');
  assert.equal(pageUrl('/press/article-510'), 'https://cult-after-dark.lovable.app/press/article-510');
});