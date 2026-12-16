// -----------------------------------------------------------------------------
// Device type: E.ON CONTRACT. One device carrying the meter index and the
// figures computed from the readings (see src/contract.js).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
} from '@gladysassistant/integration-sdk';
import { publishContractStates, TRIGGERS } from '../contract.js';
import { DEVICE_TYPE, contractDeviceId, contractFeatureIds } from '../ids.js';

const logger = createLogger({ name: 'contract' });

export const contract = {
  key: DEVICE_TYPE,
  sceneTriggers: Object.values(TRIGGERS),

  deviceExternalId: contractDeviceId,

  buildDevice(gladys) {
    const ids = contractFeatureIds(gladys);
    return {
      name: 'E.ON electricity contract',
      external_id: contractDeviceId(gladys),
      features: [
        {
          name: 'Meter index',
          external_id: ids.index,
          category: DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
          type: DEVICE_FEATURE_TYPES.ENERGY_SENSOR.INDEX,
          unit: DEVICE_FEATURE_UNITS.KILOWATT_HOUR,
          min: 0,
          max: 100_000_000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Average daily consumption',
          external_id: ids.daily,
          category: DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
          type: DEVICE_FEATURE_TYPES.ENERGY_SENSOR.DAILY_CONSUMPTION,
          unit: DEVICE_FEATURE_UNITS.KILOWATT_HOUR,
          min: 0,
          max: 100_000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Cost since the first reading',
          external_id: ids.cost,
          category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
          type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.EURO,
          min: 0,
          max: 10_000_000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Advance payment balance',
          external_id: ids.balance,
          category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
          type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.EURO,
          min: -10_000_000,
          max: 10_000_000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  // Re-publish the last known values (connection, config change: the tariff
  // drives cost and balance).
  async republish(gladys, config) {
    logger.debug('Republishing the contract states');
    await publishContractStates(gladys, config);
  },
};
