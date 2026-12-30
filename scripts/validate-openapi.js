/**
 * Validação básica do contrato OpenAPI da DinoAtlas API.
 *
 * Verifica:
 * - YAML parseável e versão OpenAPI 3.0.x;
 * - info.version alinhada ao package.json;
 * - todos os $refs internos resolvem;
 * - operationIds únicos;
 * - parâmetros de caminho declarados nas operações;
 * - cobertura das 36 rotas GET sob /api + GET /health;
 * - resposta 413 (PayloadTooLarge) documentada com X-Request-Id;
 * - exemplos presentes nas respostas de sucesso e erro.
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const PROJECT_ROOT = path.join(__dirname, '..');
const OPENAPI_PATH = path.join(PROJECT_ROOT, 'docs', 'openapi.yaml');
const PACKAGE_PATH = path.join(PROJECT_ROOT, 'package.json');

const errors = [];

const fail = (message) => {
  errors.push(message);
};

const loadYaml = () => {
  const content = fs.readFileSync(OPENAPI_PATH, 'utf8');
  return yaml.load(content);
};

const resolvePointer = (root, pointer) => {
  const parts = pointer
    .replace(/^#\//, '')
    .split('/')
    .map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~'));

  let current = root;
  for (const part of parts) {
    if (current === null || current === undefined || !(part in current)) {
      return undefined;
    }
    current = current[part];
  }
  return current;
};

const collectRefs = (node, refs = []) => {
  if (Array.isArray(node)) {
    for (const item of node) collectRefs(item, refs);
    return refs;
  }
  if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (key === '$ref' && typeof value === 'string') refs.push(value);
      else collectRefs(value, refs);
    }
  }
  return refs;
};

const validate = () => {
  const spec = loadYaml();
  const pkg = JSON.parse(fs.readFileSync(PACKAGE_PATH, 'utf8'));

  if (!spec || typeof spec !== 'object') {
    fail('OpenAPI inválido: raiz não é um objeto.');
    return;
  }

  if (typeof spec.openapi !== 'string' || !/^3\.0\.\d+$/.test(spec.openapi)) {
    fail(`Versão OpenAPI inesperada: ${spec.openapi || '(ausente)'}`);
  }

  if (!spec.info || spec.info.version !== pkg.version) {
    fail(`info.version (${spec.info && spec.info.version}) difere de package.json (${pkg.version}).`);
  }

  const refs = collectRefs(spec);
  for (const ref of refs) {
    if (!ref.startsWith('#/')) {
      fail(`$ref externo não permitido: ${ref}`);
      continue;
    }
    if (resolvePointer(spec, ref) === undefined) {
      fail(`$ref não resolvido: ${ref}`);
    }
  }

  const paths = spec.paths || {};
  const operationIds = new Map();
  const apiGetPaths = [];
  let operationCount = 0;
  let inserted413 = 0;

  for (const [pathName, pathItem] of Object.entries(paths)) {
    if (!pathItem || typeof pathItem !== 'object') {
      fail(`Path inválido: ${pathName}`);
      continue;
    }

    const pathParams = new Set(
      Array.isArray(pathItem.parameters)
        ? pathItem.parameters
          .map((param) => param && param.$ref
            ? resolvePointer(spec, param.$ref)
            : param)
          .filter(Boolean)
          .map((param) => param.name)
        : []
    );

    for (const [method, operation] of Object.entries(pathItem)) {
      if (['parameters', 'summary', 'description', 'servers'].includes(method)) continue;
      if (method !== 'get') fail(`Método não esperado em ${pathName}: ${method}`);
      if (!operation || typeof operation !== 'object') {
        fail(`Operação inválida em ${pathName} ${method}`);
        continue;
      }
      operationCount += 1;

      if (pathName.startsWith('/api/') || pathName === '/api') {
        apiGetPaths.push(pathName);
      }

      if (!operation.operationId) {
        fail(`Operação sem operationId: ${method.toUpperCase()} ${pathName}`);
      } else if (operationIds.has(operation.operationId)) {
        fail(`operationId duplicado: ${operation.operationId}`);
      } else {
        operationIds.set(operation.operationId, pathName);
      }

      const operationParams = Array.isArray(operation.parameters)
        ? operation.parameters
          .map((param) => param && param.$ref
            ? resolvePointer(spec, param.$ref)
            : param)
          .filter(Boolean)
        : [];
      const declaredParams = new Set([
        ...pathParams,
        ...operationParams.map((param) => param.name)
      ]);

      for (const match of pathName.matchAll(/\{([^}]+)\}/g)) {
        if (!declaredParams.has(match[1])) {
          fail(`Parâmetro de caminho não declarado em ${pathName}: ${match[1]}`);
        }
      }

      const responses = operation.responses || {};
      if (!responses['200']) {
        fail(`Operação sem resposta 200: ${method.toUpperCase()} ${pathName}`);
      }
      if (!responses['413']) {
        fail(`Operação sem resposta 413: ${method.toUpperCase()} ${pathName}`);
      } else {
        inserted413 += 1;
      }
      if (responses['405']) {
        fail(`Resposta 405 não deve ser documentada enquanto o comportamento for 404: ${method.toUpperCase()} ${pathName}`);
      }
    }
  }

  if (operationCount !== 37) {
    fail(`Total de operações esperado: 37; encontrado: ${operationCount}`);
  }
  if (apiGetPaths.length !== 36) {
    fail(`Total de paths GET sob /api esperado: 36; encontrado: ${apiGetPaths.length}`);
  }
  if (!paths['/health'] || !paths['/health'].get) {
    fail('GET /health não documentado.');
  }
  if (inserted413 !== operationCount) {
    fail('Nem todas as operações documentam 413.');
  }

  const routes = require('../server/routes');
  const { countGetRoutes } = require('../server/utils/endpoints');
  const expressRouteCount = countGetRoutes(routes.stack);
  if (expressRouteCount !== apiGetPaths.length) {
    fail(`Rotas GET montadas em server/routes (${expressRouteCount}) diferem dos paths /api no OpenAPI (${apiGetPaths.length}).`);
  }

  const responses = (spec.components && spec.components.responses) || {};
  const payloadTooLarge = responses.PayloadTooLarge;
  if (!payloadTooLarge) {
    fail('components.responses.PayloadTooLarge ausente.');
  } else {
    if (!payloadTooLarge.headers || !payloadTooLarge.headers['X-Request-Id']) {
      fail('PayloadTooLarge sem header X-Request-Id.');
    }
    const content = payloadTooLarge.content && payloadTooLarge.content['application/json'];
    if (!content || (!content.example && !content.examples)) {
      fail('PayloadTooLarge sem exemplo.');
    }
  }

  for (const [name, response] of Object.entries(responses)) {
    const content = response && response.content;
    if (!content) {
      fail(`Response component sem content: ${name}`);
      continue;
    }
    for (const [mediaType, media] of Object.entries(content)) {
      if (!media.schema) {
        fail(`Response ${name} (${mediaType}) sem schema.`);
      }
      if (!media.example && !media.examples) {
        fail(`Response ${name} (${mediaType}) sem exemplo representativo.`);
      }
    }
  }
};

try {
  validate();
} catch (error) {
  fail(`Falha ao carregar/validar OpenAPI: ${error.message}`);
}

if (errors.length > 0) {
  console.error(`OpenAPI inválido (${errors.length} problema(s)):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

const spec = loadYaml();
console.log(
  `OpenAPI ${spec.info.version} válido: ${Object.keys(spec.paths).length} paths, ` +
  `${Object.keys(spec.components.responses).length} respostas, ` +
  `${Object.keys(spec.components.schemas).length} schemas.`
);
