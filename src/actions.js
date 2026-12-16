// Manifest actions: buttons of the Configuration screen.

import { ReadingError, recordReading, summarize } from './contract.js';
import { loadReadings } from './store.js';
import { t } from './i18n.js';

export const ACTIONS = {
  async record_reading(gladys, { fields, config, dataDir }) {
    try {
      const s = await recordReading(gladys, config, Number(fields.index), { dataDir });
      return t(
        `Reading ${s.index} kWh saved.`,
        `Relevé de ${s.index} kWh enregistré.`,
        `Zählerstand ${s.index} kWh gespeichert.`,
        `Lectura de ${s.index} kWh guardada.`,
      );
    } catch (err) {
      if (err instanceof ReadingError) {
        return err.localized;
      }
      throw err;
    }
  },

  async show_summary(gladys, { config, dataDir }) {
    const s = summarize(await loadReadings(dataDir), config);
    if (!s) {
      return t(
        'No meter reading yet.',
        'Aucun relevé pour le moment.',
        'Noch kein Zählerstand.',
        'Aún no hay lecturas.',
      );
    }
    const cost = s.costEur === null ? '-' : s.costEur;
    const balance = s.balanceEur === null ? '-' : s.balanceEur;
    return t(
      `Index ${s.index} kWh, cost ${cost} EUR, balance ${balance} EUR.`,
      `Index ${s.index} kWh, coût ${cost} EUR, solde ${balance} EUR.`,
      `Zählerstand ${s.index} kWh, Kosten ${cost} EUR, Saldo ${balance} EUR.`,
      `Índice ${s.index} kWh, coste ${cost} EUR, saldo ${balance} EUR.`,
    );
  },
};
