// Multi-language texts shown by the code (action messages, widget content).
// Gladys picks the language of the user, `en` being the mandatory fallback.

/**
 * @param {string} en
 * @param {string} fr
 * @param {string} de
 * @param {string} es
 */
export function t(en, fr, de, es) {
  return { en, fr, de, es };
}
