import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { ACTIONS } from '../src/actions.js';
import { normalizeConfig } from '../src/config.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { tempDir } from './helpers.js';

const config = normalizeConfig();
const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const outputKeys = (key) =>
  manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);

test('record_meter_reading stores the reading, returns declared outputs, fires no trigger', async () => {
  const dataDir = await tempDir();
  const gladys = createFakeGladys();
  await SCENE_ACTIONS.record_meter_reading(gladys, { fields: { index: 100 }, config, dataDir });
  const outputs = await SCENE_ACTIONS.record_meter_reading(gladys, {
    fields: { index: 150 },
    config,
    dataDir,
  });
  assert.equal(outputs.index, 150);
  assert.equal(outputs.consumption_kwh, 50);
  assert.deepEqual(Object.keys(outputs).sort(), outputKeys('record_meter_reading').sort());
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no loop through the trigger');
});

test('record_meter_reading fails on a decreasing index', async () => {
  const dataDir = await tempDir();
  const gladys = createFakeGladys();
  await SCENE_ACTIONS.record_meter_reading(gladys, { fields: { index: 100 }, config, dataDir });
  await assert.rejects(
    SCENE_ACTIONS.record_meter_reading(gladys, { fields: { index: 90 }, config, dataDir }),
    /lower than the previous/,
  );
});

test('get_contract_summary returns nulls without readings', async () => {
  const outputs = await SCENE_ACTIONS.get_contract_summary(createFakeGladys(), {
    config,
    dataDir: await tempDir(),
  });
  assert.deepEqual(Object.keys(outputs).sort(), outputKeys('get_contract_summary').sort());
  assert.equal(outputs.index, null);
});

test('manifest actions answer in the four languages', async () => {
  const dataDir = await tempDir();
  const gladys = createFakeGladys();
  const saved = await ACTIONS.record_reading(gladys, { fields: { index: 10 }, config, dataDir });
  const refused = await ACTIONS.record_reading(gladys, { fields: { index: 5 }, config, dataDir });
  const summary = await ACTIONS.show_summary(gladys, { config, dataDir });
  for (const message of [saved, refused, summary]) {
    for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang]);
  }
});
