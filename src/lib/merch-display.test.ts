import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert';
import { isHangingMerch } from './merch-display';
describe('merch presentation', () => {
  test('kaos and hoodies appear on the clothing rail', () => {
    assert.equal(isHangingMerch('510 Tee', 'Kaos 510'), true);
    assert.equal(isHangingMerch('510 Hoodie', 'Hoodie 510'), true);
    assert.equal(isHangingMerch('ESA X PERIH LONG SLEEVE', 'Lengan panjang'), true);
  });
  test('keychains and other objects are not hung as clothing', () => {
    assert.equal(isHangingMerch('510 Keychain', 'Gantungan kunci 510'), false);
    assert.equal(isHangingMerch('Ripple Vinyl', 'Vinil Ripple'), false);
  });
});
