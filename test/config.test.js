import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, normalizeConfig } from '../src/config.js';

test('normalizeConfig falls back on the defaults', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces strings and rejects garbage', () => {
  const config = normalizeConfig({
    contract_number: ' 42 ',
    price_per_kwh: '0.29',
    base_price_month: 'abc',
    monthly_advance: -5,
  });
  assert.equal(config.contract_number, '42');
  assert.equal(config.price_per_kwh, 0.29);
  assert.equal(config.base_price_month, DEFAULT_CONFIG.base_price_month);
  assert.equal(config.monthly_advance, DEFAULT_CONFIG.monthly_advance);
});
