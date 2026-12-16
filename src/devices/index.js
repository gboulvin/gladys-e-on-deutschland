// -----------------------------------------------------------------------------
// Device registry: one file per device type (see contract.js).
// -----------------------------------------------------------------------------

import { contract } from './contract.js';

export const DEVICE_BLUEPRINTS = [contract];

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

/** Discovery payload for Gladys (all devices). */
export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

/** Re-publish the last known states of every device. */
export async function republishAll(gladys, config) {
  for (const bp of DEVICE_BLUEPRINTS) {
    await bp.republish?.(gladys, config);
  }
}
