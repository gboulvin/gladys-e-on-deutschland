// External ids of the contract device. External ids are forever: Gladys keys
// the history, scenes and dashboards on them.

export const DEVICE_TYPE = 'contract';
// One contract per integration: a fixed id, never the contract number the user
// can edit.
const PLATFORM_DEVICE_ID = 'electricity';

const FEATURE = { INDEX: 'index', DAILY: 'daily-consumption', COST: 'cost', BALANCE: 'balance' };

export function contractDeviceId(gladys) {
  return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
}

export function contractFeatureIds(gladys) {
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  return {
    index: ids.feature(FEATURE.INDEX),
    daily: ids.feature(FEATURE.DAILY),
    cost: ids.feature(FEATURE.COST),
    balance: ids.feature(FEATURE.BALANCE),
  };
}
