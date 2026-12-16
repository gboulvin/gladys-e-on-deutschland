// -----------------------------------------------------------------------------
// Dashboard widget: the contract at a glance (declared in the manifest
// `widgets`, registered by index.js).
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { publishContractStates, summarize } from './contract.js';
import { contractFeatureIds } from './ids.js';
import { loadReadings } from './store.js';
import { t } from './i18n.js';

const logger = createLogger({ name: 'widgets' });

export const CONTRACT_STATUS_WIDGET = 'contract_status';
const ACTIONS = { REFRESH: 'refresh' };

const fmt = (value, digits = 2) => (value === null ? '-' : value.toFixed(digits));

export const WIDGETS = {
  [CONTRACT_STATUS_WIDGET]: {
    async get(gladys, { config, dataDir }) {
      logger.debug(`onWidgetGet <- ${CONTRACT_STATUS_WIDGET}`);
      const summary = summarize(await loadReadings(dataDir), config);
      const ids = contractFeatureIds(gladys);
      const components = [
        // Live tiles, following the published states.
        {
          type: 'value',
          label: t('Meter index', 'Index compteur', 'Zählerstand', 'Índice contador'),
          icon: 'zap',
          device_feature: ids.index,
        },
        {
          type: 'value',
          label: t('Balance', 'Solde', 'Saldo', 'Saldo'),
          icon: 'euro',
          device_feature: ids.balance,
        },
      ];
      if (summary) {
        const balanceColor =
          summary.balanceEur === null
            ? WIDGET_COLORS.NEUTRAL
            : summary.balanceEur < 0
              ? WIDGET_COLORS.DANGER
              : WIDGET_COLORS.SUCCESS;
        components.push({
          type: 'status',
          items: [
            {
              label: t('Contract', 'Contrat', 'Vertrag', 'Contrato'),
              icon: 'file-text',
              value: config.contract_number || '-',
              color: WIDGET_COLORS.NEUTRAL,
            },
            {
              label: t('Last reading', 'Dernier relevé', 'Letzter Stand', 'Última lectura'),
              icon: 'calendar',
              value: summary.lastReadingAt.slice(0, 10),
              color: WIDGET_COLORS.NEUTRAL,
            },
            {
              label: t('kWh per day', 'kWh par jour', 'kWh pro Tag', 'kWh por día'),
              icon: 'activity',
              value: fmt(summary.dailyKwh),
              color: WIDGET_COLORS.INFO,
            },
            {
              label: t('Cost (EUR)', 'Coût (EUR)', 'Kosten (EUR)', 'Coste (EUR)'),
              icon: 'euro',
              value: fmt(summary.costEur),
              color: balanceColor,
            },
          ],
        });
      } else {
        components.push({
          type: 'text',
          text: t(
            'No meter reading yet: record one in the integration settings.',
            "Aucun relevé : saisissez-en un dans les réglages de l'intégration.",
            'Noch kein Zählerstand: In den Einstellungen der Integration erfassen.',
            'Sin lecturas: registra una en los ajustes de la integración.',
          ),
        });
      }
      components.push({
        type: 'button',
        label: t('Refresh', 'Actualiser', 'Aktualisieren', 'Actualizar'),
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, config, dataDir }) {
      logger.info(`onWidgetAction <- ${CONTRACT_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await publishContractStates(gladys, config, { dataDir });
        return t(
          'Values refreshed.',
          'Valeurs actualisées.',
          'Werte aktualisiert.',
          'Valores actualizados.',
        );
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config change, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
