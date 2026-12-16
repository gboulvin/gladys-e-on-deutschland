// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema`
// of the manifest. Defaults MUST stay consistent with the manifest defaults.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  contract_number: '', // informational, shown in the widget
  price_per_kwh: 0.35, // EUR per kWh, all taxes included (Arbeitspreis)
  base_price_month: 12, // EUR per month (Grundpreis)
  monthly_advance: 80, // EUR per month (Abschlag)
};

// A form can send numbers as strings, or garbage: fall back on the default.
function positiveNumber(value, fallback) {
  const number = Number(value ?? fallback);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    contract_number: String(raw.contract_number ?? '').trim(),
    price_per_kwh: positiveNumber(raw.price_per_kwh, DEFAULT_CONFIG.price_per_kwh),
    base_price_month: positiveNumber(raw.base_price_month, DEFAULT_CONFIG.base_price_month),
    monthly_advance: positiveNumber(raw.monthly_advance, DEFAULT_CONFIG.monthly_advance),
  };
}
