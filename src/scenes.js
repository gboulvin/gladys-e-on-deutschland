// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js. Scene TRIGGERS are fired by src/contract.js.
//
// A scene action never fires a trigger (`fireEvents: false`): a scene bound to
// that trigger would loop through the integration.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { recordReading, summarize } from './contract.js';
import { loadReadings } from './store.js';

const logger = createLogger({ name: 'scenes' });

const outputsOf = (summary) => ({
  index: summary?.index ?? null,
  consumption_kwh: summary?.sinceKwh ?? null,
  daily_kwh: summary?.dailyKwh ?? null,
  cost_eur: summary?.costEur ?? null,
  balance_eur: summary?.balanceEur ?? null,
});

export const SCENE_ACTIONS = {
  async record_meter_reading(gladys, { fields, config, dataDir }) {
    logger.info('Scene action record_meter_reading');
    const summary = await recordReading(gladys, config, Number(fields.index), {
      dataDir,
      fireEvents: false,
    });
    return outputsOf(summary);
  },

  async get_contract_summary(gladys, { config, dataDir }) {
    logger.info('Scene action get_contract_summary');
    return outputsOf(summarize(await loadReadings(dataDir), config));
  },
};
