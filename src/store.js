// -----------------------------------------------------------------------------
// Persistence of the meter readings. The container rootfs is read-only: the
// only writable place is the /data volume.
// -----------------------------------------------------------------------------

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const DEFAULT_DATA_DIR = process.env.EON_DATA_DIR ?? '/data';
const FILE = 'readings.json';

/**
 * Load the readings, oldest first. A missing or corrupt file means none.
 * @returns {Promise<{ at: string, index: number }[]>}
 */
export async function loadReadings(dataDir = DEFAULT_DATA_DIR) {
  try {
    const list = JSON.parse(await readFile(path.join(dataDir, FILE), 'utf8'));
    return Array.isArray(list)
      ? list.filter((r) => Number.isFinite(r?.index) && !Number.isNaN(Date.parse(r?.at)))
      : [];
  } catch {
    return [];
  }
}

/** Write atomically (temp file + rename): a crash never leaves a torn file. */
export async function saveReadings(readings, dataDir = DEFAULT_DATA_DIR) {
  await mkdir(dataDir, { recursive: true });
  const target = path.join(dataDir, FILE);
  const temp = `${target}.tmp`;
  await writeFile(temp, JSON.stringify(readings), 'utf8');
  await rename(temp, target);
}
