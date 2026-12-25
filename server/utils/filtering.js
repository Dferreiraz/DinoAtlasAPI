/**
 * filtering.js
 * Aplica filtros de correspondência exata e de limites (min/max).
 * A validação sintática dos parâmetros é feita pelo middleware antes daqui.
 *
 * Política de compatibilidade: apenas os filtros declarados nas allowlists de
 * validation.js alteram o resultado. Qualquer parâmetro desconhecido é
 * ignorado, inclusive nomes arbitrários terminados em Min/Max.
 */

const {
  EXACT_FILTERS,
  NUMERIC_FILTERS
} = require('./validation');

const SUPPORTED_EXACT_FILTERS = new Set(EXACT_FILTERS);
const SUPPORTED_NUMERIC_FILTERS = new Set(NUMERIC_FILTERS);
const RESERVED_QUERY_PARAMS = new Set(['page', 'limit', 'sort', 'order', 'search']);

/**
 * Filtra um array de objetos usando apenas os filtros suportados.
 * @param {Array} data - Os dados originais.
 * @param {Object} queryParams - Os parâmetros de query (ex: req.query).
 * @returns {Array} O novo array filtrado.
 */
/**
 * Compara um valor do registro com o valor recebido na query.
 * Campos numéricos aceitam representações com zeros à esquerda e decimais
 * (ex: "01" = 1 e "10.5" = 10.5). Campos textuais usam comparação por string.
 *
 * @param {*} itemValue - Valor armazenado no registro.
 * @param {*} queryValue - Valor validado recebido na query.
 * @returns {Boolean}
 */
const valuesMatch = (itemValue, queryValue) => {
  if (typeof itemValue === 'number') {
    if (typeof queryValue === 'string' && /^\d+(\.\d+)?$/.test(queryValue)) {
      return Number(queryValue) === itemValue;
    }
    return itemValue === queryValue;
  }

  return String(itemValue) === String(queryValue);
};

const filterData = (data, queryParams) => {
  if (!queryParams || Object.keys(queryParams).length === 0) return data;

  return data.filter(item => {
    let isValid = true;

    for (const [key, value] of Object.entries(queryParams)) {
      if (RESERVED_QUERY_PARAMS.has(key)) continue;

      // Filtros de faixa: somente as chaves declaradas em NUMERIC_FILTERS.
      if (SUPPORTED_NUMERIC_FILTERS.has(key)) {
        const prop = key.slice(0, -3);
        const boundary = Number(value);
        const isMin = key.endsWith('Min');
        const validBoundary = Number.isFinite(boundary)
          && typeof item[prop] === 'number'
          && (isMin ? item[prop] >= boundary : item[prop] <= boundary);

        if (!validBoundary) {
          isValid = false;
        }
        continue;
      }

      // Qualquer outro parâmetro fora da allowlist é ignorado.
      if (!SUPPORTED_EXACT_FILTERS.has(key)) continue;

      const itemValue = item[key];
      if (itemValue === undefined) {
        isValid = false;
        continue;
      }

      // Campos array (ex: countryId: [1, 5]) usam correspondência por inclusão.
      if (Array.isArray(itemValue)) {
        if (!itemValue.some((entry) => valuesMatch(entry, value))) {
          isValid = false;
        }
      } else if (!valuesMatch(itemValue, value)) {
        isValid = false;
      }
    }

    return isValid;
  });
};

module.exports = filterData;
