/**
 * Exceções explícitas de integridade.
 *
 * Cada entrada só pode ocultar exatamente a violação descrita. O teste de
 * integridade falha se uma entrada deixar de corresponder a uma violação real
 * (entrada obsoleta) ou se surgir qualquer violação não listada aqui.
 *
 * Situação atual: todas as associações de formação foram corrigidas com base
 * em fonte paleontológica/estratigráfica, portanto as listas de exceções de
 * formação estão vazias.
 *
 * Documentação: docs/data-integrity.md
 */

const ORPHAN_FORMATION_REFERENCES = Object.freeze([]);

const FORMATION_PERIOD_MISMATCHES = Object.freeze([]);

const FORMATION_COUNTRY_MISMATCHES = Object.freeze([]);

const DUPLICATE_FAMILY_NAMES = Object.freeze([
  { name: 'Ceratopsidae', ids: [2, 13], reason: 'ID 2 é legado sem uso; ID 13 é canônico; ambos mantidos para preservar IDs públicos e compartilham o mesmo cladeId.' },
  { name: 'Stegosauridae', ids: [3, 14], reason: 'ID 3 é legado sem uso; ID 14 é canônico; ambos mantidos para preservar IDs públicos e compartilham o mesmo cladeId.' },
  { name: 'Brachiosauridae', ids: [4, 12], reason: 'ID 4 é legado sem uso; ID 12 é canônico; ambos mantidos para preservar IDs públicos e compartilham o mesmo cladeId.' },
  { name: 'Dromaeosauridae', ids: [5, 15], reason: 'ID 5 é legado sem uso; ID 15 é canônico; ambos mantidos para preservar IDs públicos e compartilham o mesmo cladeId.' },
  { name: 'Spinosauridae', ids: [6, 11], reason: 'ID 6 é legado sem uso; ID 11 é canônico; ambos mantidos para preservar IDs públicos e compartilham o mesmo cladeId.' },
  { name: 'Allosauridae', ids: [7, 16], reason: 'ID 7 é legado sem uso; ID 16 é canônico; ambos mantidos para preservar IDs públicos e compartilham o mesmo cladeId.' },
  { name: 'Ankylosauridae', ids: [8, 23], reason: 'ID 8 é legado sem uso; ID 23 é canônico; ambos mantidos para preservar IDs públicos e compartilham o mesmo cladeId.' },
  { name: 'Diplodocidae', ids: [9, 19], reason: 'ID 9 é legado sem uso; ID 19 é canônico; ambos mantidos para preservar IDs públicos e compartilham o mesmo cladeId.' },
  { name: 'Hadrosauridae', ids: [10, 21], reason: 'ID 10 é legado sem uso; ID 21 é canônico; ambos mantidos para preservar IDs públicos e compartilham o mesmo cladeId.' }
]);

// Decisão explícita: os IDs legados 2–10 permanecem na base para preservar os
// IDs públicos existentes. Não são referenciados por nenhum dinossauro e
// recebem o mesmo cladeId da família canônica correspondente.
const LEGACY_FAMILY_IDS = Object.freeze([2, 3, 4, 5, 6, 7, 8, 9, 10]);

const canonicalKey = (dinosaurId, formationId) => `dinosaur:${dinosaurId}:formation:${formationId}`;

module.exports = {
  ORPHAN_FORMATION_REFERENCES,
  FORMATION_PERIOD_MISMATCHES,
  FORMATION_COUNTRY_MISMATCHES,
  DUPLICATE_FAMILY_NAMES,
  LEGACY_FAMILY_IDS,
  canonicalKey
};
