import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { recordReading } from '../src/contract.js';
import { normalizeConfig } from '../src/config.js';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { CONTRACT_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { tempDir } from './helpers.js';

const widget = WIDGETS[CONTRACT_STATUS_WIDGET];
const config = normalizeConfig({ contract_number: '123' });
const get = (gladys, dataDir) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config, dataDir });

test('the widget is valid without any reading, and invites to record one', async () => {
  const content = await get(createFakeGladys(), await tempDir());
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(content.components.some((c) => c.type === 'text'));
});

test('the widget is valid with readings and its live tiles are real features', async () => {
  const dataDir = await tempDir();
  const gladys = createFakeGladys();
  await recordReading(gladys, config, 100, { now: new Date('2026-01-01'), dataDir });
  await recordReading(gladys, config, 200, { now: new Date('2026-01-11'), dataDir });
  const content = await get(gladys, dataDir);
  assert.deepEqual(validateWidgetContent(content), []);
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = content.components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) assert.ok(featureIds.has(tile.device_feature));
});

test('the refresh button republishes the states and answers a toast', async () => {
  const dataDir = await tempDir();
  const gladys = createFakeGladys();
  await recordReading(gladys, config, 100, { now: new Date('2026-01-01'), dataDir });
  const before = gladys.fake.states.length;
  const message = await widget.action(gladys, {
    actionKey: 'refresh',
    params: {},
    config,
    dataDir,
  });
  assert.ok(message.en);
  assert.ok(gladys.fake.states.length > before);
});

test('an unknown widget action fails', async () => {
  await assert.rejects(
    widget.action(createFakeGladys(), { actionKey: 'nope', params: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
