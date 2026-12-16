// -----------------------------------------------------------------------------
// Contract maths and readings workflow.
//
// E.ON Deutschland publishes no public API for its customers, so the meter
// readings are entered by the user (Configuration screen, scene action) and
// everything else — consumption, cost, advance-payment balance — is computed
// here from the tariff of the contract. Nothing leaves the home network.
// -----------------------------------------------------------------------------

import { loadReadings, saveReadings } from './store.js';
import { contractDeviceId, contractFeatureIds } from './ids.js';
import { t } from './i18n.js';

const DAY_MS = 86_400_000;
const DAYS_PER_MONTH = 365.25 / 12;

export const TRIGGERS = {
  METER_READING_RECORDED: 'meter_reading_recorded',
  BALANCE_NEGATIVE: 'balance_negative',
};

const round = (value, digits = 2) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

/**
 * Figures of the contract at the latest reading, or `null` without readings.
 * The period runs from the first to the latest reading.
 * @param {{ at: string, index: number }[]} readings oldest first
 */
export function summarize(readings, config) {
  if (readings.length === 0) {
    return null;
  }
  const first = readings[0];
  const last = readings.at(-1);
  const summary = {
    index: last.index,
    lastReadingAt: last.at,
    readings: readings.length,
    sinceKwh: null,
    dailyKwh: null,
    periodKwh: 0,
    periodDays: 0,
    costEur: null,
    balanceEur: null,
  };
  if (readings.length < 2) {
    return summary;
  }
  const previous = readings.at(-2);
  const sinceDays = (Date.parse(last.at) - Date.parse(previous.at)) / DAY_MS;
  summary.sinceKwh = round(last.index - previous.index, 3);
  summary.dailyKwh = sinceDays > 0 ? round(summary.sinceKwh / sinceDays, 3) : null;
  summary.periodKwh = round(last.index - first.index, 3);
  summary.periodDays = round((Date.parse(last.at) - Date.parse(first.at)) / DAY_MS, 2);
  const months = summary.periodDays / DAYS_PER_MONTH;
  const cost = summary.periodKwh * config.price_per_kwh + months * config.base_price_month;
  summary.costEur = round(cost);
  // Positive: credit (advances exceed the cost), negative: a top-up is due.
  summary.balanceEur = round(months * config.monthly_advance - cost);
  return summary;
}

/** An invalid reading: `message` is English, `localized` carries all languages. */
export class ReadingError extends Error {
  constructor(localized) {
    super(localized.en);
    this.localized = localized;
  }
}

/** Validate a new index against the history; throws a multi-language error. */
function checkIndex(index, readings) {
  if (!Number.isFinite(index) || index < 0) {
    throw new ReadingError(
      t(
        'The meter reading must be a positive number (kWh).',
        'Le relevé doit être un nombre positif (kWh).',
        'Der Zählerstand muss eine positive Zahl sein (kWh).',
        'La lectura debe ser un número positivo (kWh).',
      ),
    );
  }
  const last = readings.at(-1);
  if (last && index < last.index) {
    throw new ReadingError(
      t(
        `The meter reading (${index}) is lower than the previous one (${last.index}).`,
        `Le relevé (${index}) est inférieur au précédent (${last.index}).`,
        `Der Zählerstand (${index}) ist niedriger als der vorherige (${last.index}).`,
        `La lectura (${index}) es inferior a la anterior (${last.index}).`,
      ),
    );
  }
}

/**
 * Publish the states of the contract device from the stored readings.
 * @param {import('@gladysassistant/integration-sdk').GladysIntegration} gladys
 */
export async function publishContractStates(gladys, config, { dataDir } = {}) {
  const summary = summarize(await loadReadings(dataDir), config);
  if (!summary) {
    return null;
  }
  const ids = contractFeatureIds(gladys);
  const states = [{ device_feature_external_id: ids.index, state: summary.index }];
  if (summary.dailyKwh !== null) {
    states.push({ device_feature_external_id: ids.daily, state: summary.dailyKwh });
  }
  if (summary.costEur !== null) {
    states.push({ device_feature_external_id: ids.cost, state: summary.costEur });
    states.push({ device_feature_external_id: ids.balance, state: summary.balanceEur });
  }
  await gladys.publishStates(states);
  return summary;
}

/**
 * Store a meter reading, publish the states and (optionally) fire the scene
 * triggers.
 *
 * `fireEvents` MUST be false when the call comes from a scene action: a scene
 * bound to the trigger would otherwise loop through the integration.
 */
export async function recordReading(
  gladys,
  config,
  index,
  { now = new Date(), dataDir, fireEvents = true } = {},
) {
  const readings = await loadReadings(dataDir);
  checkIndex(index, readings);
  const before = summarize(readings, config);
  readings.push({ at: now.toISOString(), index });
  await saveReadings(readings, dataDir);
  const summary = await publishContractStates(gladys, config, { dataDir });

  if (fireEvents) {
    const device = contractDeviceId(gladys);
    // Trend against the average of the whole period, when there is one.
    const periodAverage = summary.periodDays > 0 ? summary.periodKwh / summary.periodDays : null;
    let trend = null;
    if (summary.dailyKwh !== null && periodAverage !== null) {
      trend = summary.dailyKwh > periodAverage ? 'higher' : 'lower';
    }
    await gladys.publishSceneEvent(TRIGGERS.METER_READING_RECORDED, {
      device,
      trend,
      index: summary.index,
      consumption_kwh: summary.sinceKwh,
      daily_kwh: summary.dailyKwh,
      cost_eur: summary.costEur,
      balance_eur: summary.balanceEur,
    });
    // Only on the crossing, not on every later reading while it stays negative.
    if (summary.balanceEur !== null && summary.balanceEur < 0 && !(before?.balanceEur < 0)) {
      await gladys.publishSceneEvent(TRIGGERS.BALANCE_NEGATIVE, {
        device,
        balance_eur: summary.balanceEur,
        cost_eur: summary.costEur,
      });
    }
  }
  return summary;
}
