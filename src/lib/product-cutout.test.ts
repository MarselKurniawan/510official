import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { cutoutWhiteBackdrop } from './product-cutout';
test('removes connected white backdrop but preserves white artwork within clothing', () => {
  const pixels = new Uint8ClampedArray(5 * 5 * 4).fill(255);
  for (let y = 1; y <= 3; y++) for (let x = 1; x <= 3; x++) { const i = (y * 5 + x) * 4; pixels[i] = 20; pixels[i + 1] = 20; pixels[i + 2] = 20; }
  const center = (2 * 5 + 2) * 4; pixels[center] = 255; pixels[center + 1] = 255; pixels[center + 2] = 255;
  assert.deepEqual(cutoutWhiteBackdrop(pixels, 5, 5), { left: 1, top: 1, width: 3, height: 3 });
  assert.equal(pixels[3], 0);
  assert.equal(pixels[center + 3], 255);
});
