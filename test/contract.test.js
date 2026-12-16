import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { readFile } from 'node:fs/promises';
import { ReadingError, recordReading, summarize } from '../src/contract.js';
import { normalizeConfig } from '../src/config.js';
import { buildDiscoveredDevices, SCENE_TRIGGER_KEYS } from '../src/devices/index.js';
import { contractFeatureIds } from '../src/ids.js';
import { loadReadings } from '../src/store.js';
import { tempDir } from './helpers.js';

const config = normalizeConfig({ price_per_kwh: 0.3, base_price_month: 10, monthly_advance: 100 });
const at = (day) => new Date(`2026-01-${String(day).padStart(2, '0')}T12:00:00Z`);
const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);

test('summarize returns null without readings and only the index with one', () => {
  assert.equal(summarize([], config), null);
  const one = summarize([{ at: at(1).toISOString(), index: 1000 }], config);
  assert.equal(one.index, 1000);
  assert.equal(one.costEur, null);
});

test('summarize computes consumption, cost and balance', () => {
  const readings = [
    { at: at(1).toISOString(), index: 1000 },
    { at: at(11).toISOString(), index: 1100 },
    { at: at(21).toISOString(), index: 1200 },
  ];
  const s = summarize(readings, config);
  assert.equal(s.sinceKwh, 100);
  assert.equal(s.dailyKwh, 10);
  assert.equal(s.periodKwh, 200);
  assert.equal(s.periodDays, 20);
  // 200 kWh * 0.3 + 20 days of 10 EUR/month
  const months = 20 / (365.25 / 12);
  assert.equal(s.costEur, Math.round((60 + months * 10) * 100) / 100);
  assert.equal(s.balanceEur, Math.round((months * 100 - (60 + months * 10)) * 100) / 100);
});

test('recordReading stores, publishes the states and fires the trigger', async () => {
  const dataDir = await tempDir();
  const gladys = createFakeGladys();
  await recordReading(gladys, config, 1000, { now: at(1), dataDir });
  assert.equal(gladys.fake.states.length, 1, 'only the index with a single reading');
  await recordReading(gladys, config, 1100, { now: at(11), dataDir });

  const ids = contractFeatureIds(gladys);
  const published = gladys.fake.states.map((s) => s.device_feature_external_id);
  for (const id of Object.values(ids)) assert.ok(published.includes(id), id);
  assert.equal((await loadReadings(dataDir)).length, 2);
  assert.ok(gladys.fake.sceneEvents.some((e) => e.key === 'meter_reading_recorded'));
});

test('balance_negative fires once, on the crossing', async () => {
  const dataDir = await tempDir();
  const gladys = createFakeGladys();
  const poor = normalizeConfig({ price_per_kwh: 1, base_price_month: 0, monthly_advance: 10 });
  await recordReading(gladys, poor, 0, { now: at(1), dataDir });
  await recordReading(gladys, poor, 500, { now: at(11), dataDir });
  await recordReading(gladys, poor, 900, { now: at(21), dataDir });
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.equal(keys.filter((k) => k === 'balance_negative').length, 1);
});

test('recordReading with fireEvents false fires nothing', async () => {
  const dataDir = await tempDir();
  const gladys = createFakeGladys();
  await recordReading(gladys, config, 10, { now: at(1), dataDir, fireEvents: false });
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('a lower or invalid reading is refused and not stored', async () => {
  const dataDir = await tempDir();
  const gladys = createFakeGladys();
  await recordReading(gladys, config, 500, { now: at(1), dataDir });
  await assert.rejects(recordReading(gladys, config, 400, { dataDir }), ReadingError);
  await assert.rejects(recordReading(gladys, config, Number.NaN, { dataDir }), ReadingError);
  assert.equal((await loadReadings(dataDir)).length, 1);
});

test('every feature carries name, min, max, read_only and has_feedback', () => {
  const [device] = buildDiscoveredDevices(createFakeGladys(), config);
  for (const f of device.features) {
    assert.ok(f.name);
    assert.equal(typeof f.min, 'number');
    assert.equal(typeof f.max, 'number');
    assert.equal(typeof f.read_only, 'boolean');
    assert.equal(typeof f.has_feedback, 'boolean');
  }
});

test('the triggers fired are declared, with only declared data keys', async () => {
  assert.deepEqual(
    [...SCENE_TRIGGER_KEYS].sort(),
    manifest.scene_triggers.map((tr) => tr.key).sort(),
  );
  const dataDir = await tempDir();
  const gladys = createFakeGladys();
  const poor = normalizeConfig({ price_per_kwh: 1, base_price_month: 0, monthly_advance: 1 });
  await recordReading(gladys, poor, 0, { now: at(1), dataDir });
  await recordReading(gladys, poor, 300, { now: at(11), dataDir });
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((tr) => tr.key === key);
    const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
    for (const k of Object.keys(data)) assert.ok(declared.includes(k), `${key}.${k}`);
  }
});
