const express = require('express');
const path = require('path');
const compression = require('compression');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const swaggerUiDist = require('swagger-ui-dist');

const routes = require('./routes');
const middleware = require('./middleware');
const { createRateLimitKeyGenerator } = require('./utils/rateLimitKey');
const { createRateLimitHandler } = require('./utils/rateLimitHandler');
const { PUBLIC_DIR, PROJECT_ROOT } = require('./utils/paths');
const { countGetRoutes } = require('./utils/endpoints');
const version = require('./utils/version');

const OPENAPI_PATH = path.join(PROJECT_ROOT, 'docs', 'openapi.yaml');
const SWAGGER_PUBLIC_DIR = path.join(PUBLIC_DIR, 'swagger');
const SWAGGER_UI_DIR = swaggerUiDist.getAbsoluteFSPath();

// Apenas os arquivos necessários da distribuição local do Swagger UI são
// expostos; o restante (mapas, pacotes e documentação da dependência) não é.
const SWAGGER_UI_ASSETS = Object.freeze({
  'swagger-ui.css': 'swagger-ui.css',
  'swagger-ui-bundle.js': 'swagger-ui-bundle.js',
  'swagger-ui-standalone-preset.js': 'swagger-ui-standalone-preset.js',
  'favicon-16x16.png': 'favicon-16x16.png',
  'favicon-32x32.png': 'favicon-32x32.png'
});

const HTML_CACHE_CONTROL = 'no-cache';
const STATIC_CACHE_CONTROL = 'public, max-age=3600';
const COMPRESSIBLE_CONTENT_TYPE = /^(?:text\/(?:html|css|javascript|plain|xml)|application\/(?:json|javascript|yaml|x-yaml|xml)|image\/svg\+xml)/i;

// Comprime apenas respostas textuais e dados; imagens (PNG, WebP etc.) não
// passam pelo gzip/deflate, evitando reprocessamento inútil.
const shouldCompress = (req, res) => {
  const contentType = res.getHeader('Content-Type');
  if (!contentType) return false;
  return COMPRESSIBLE_CONTENT_TYPE.test(String(contentType));
};

const sendFileWithCache = (res, filePath, cacheControl) => {
  res.setHeader('Cache-Control', cacheControl);
  return res.sendFile(filePath, { cacheControl: false });
};

const setStaticCacheHeaders = (res, filePath) => {
  const cacheControl = path.extname(filePath).toLowerCase() === '.html'
    ? HTML_CACHE_CONTROL
    : STATIC_CACHE_CONTROL;
  res.setHeader('Cache-Control', cacheControl);
};

const STATIC_OPTIONS = Object.freeze({
  cacheControl: false,
  etag: true,
  setHeaders: setStaticCacheHeaders
});

const DEFAULT_RATE_LIMIT = Object.freeze({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Muitas requisições originadas deste IP. Por favor, tente novamente após 15 minutos.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Cria uma instância isolada da aplicação.
 *
 * Opções:
 * - `rateLimiter`: objeto com overrides do express-rate-limit ou `false` para
 *   desabilitar o limitador (uso exclusivo em testes isolados). O valor padrão
 *   preserva integralmente a configuração de produção.
 *
 * @param {Object} [options]
 * @param {Object|false} [options.rateLimiter]
 * @returns {import('express').Express}
 */
const createApp = (options = {}) => {
  const { rateLimiter } = options;
  const app = express();

  // O cliente público é identificado por CF-Connecting-IP no keyGenerator do
  // limiter, não por req.ip. Manter trust proxy desabilitado impede que o
  // Express reconstrua o IP a partir de X-Forwarded-For (controlável pelo
  // cliente) e evita que o socket do proxy seja confundido com o cliente.
  app.set('trust proxy', false);

  // Quantidade de rotas GET públicas sob /api, calculada a partir da pilha de
  // roteadores em vez de um número fixo sujeito a divergência.
  app.locals.publicEndpointCount = countGetRoutes(routes.stack);

  // 1. Segurança com Helmet e Content Security Policy (CSP) restritiva.
  // A interface usa apenas arquivos externos de CSS/JS, portanto não há
  // necessidade de liberar 'unsafe-inline'.
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https://res.cloudinary.com"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"]
      }
    }
  }));

  // 2. Configuração de CORS
  app.use(cors({
    origin: '*',
    methods: ['GET', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposedHeaders: [
      'X-Request-Id',
      'RateLimit-Policy',
      'RateLimit-Limit',
      'RateLimit-Remaining',
      'RateLimit-Reset',
      'Retry-After'
    ]
  }));

  // 3. Identificação da requisição (antes do limiter para que respostas 429
  // também recebam X-Request-Id e possam ser correlacionadas nos logs).
  app.use(middleware.requestId);

  // 4. Compressão HTTP para HTML, CSS, JS, JSON, YAML e SVG.
  app.use(compression({
    threshold: 0,
    filter: shouldCompress
  }));

  // 5. Rate Limiting (pode ser isolado/desabilitado apenas em testes)
  if (rateLimiter !== false) {
    const apiLimiter = rateLimit({
      ...DEFAULT_RATE_LIMIT,
      ...(rateLimiter || {}),
      // Controles fixos: overrides de teste não podem substituir a
      // identificação do cliente nem o registro seguro de bloqueios.
      keyGenerator: createRateLimitKeyGenerator(),
      handler: createRateLimitHandler()
    });
    app.use('/api', apiLimiter);
  }

  // 6. Entrega de Arquivos Estáticos (antes dos parsers para que requisições
  // de assets/HTML não passem pelo parsing de JSON ou URL-encoded).
  // Swagger UI auto-hospedado em /swagger, fora de /api (não consome cota do
  // rate limiter). O HTML e o script de inicialização são locais e não usam
  // scripts, estilos ou handlers inline; o contrato bruto fica em
  // /swagger/openapi.yaml. /docs e /api/docs permanecem inalterados.
  app.get(['/swagger', '/swagger/'], (req, res) => {
    return sendFileWithCache(res, path.join(SWAGGER_PUBLIC_DIR, 'index.html'), HTML_CACHE_CONTROL);
  });

  app.get('/swagger/swagger-init.js', (req, res) => {
    return sendFileWithCache(res, path.join(SWAGGER_PUBLIC_DIR, 'swagger-init.js'), STATIC_CACHE_CONTROL);
  });

  app.get('/swagger/openapi.yaml', (req, res) => {
    res.type('application/yaml');
    return sendFileWithCache(res, OPENAPI_PATH, STATIC_CACHE_CONTROL);
  });

  app.get('/swagger/:asset', (req, res, next) => {
    const asset = SWAGGER_UI_ASSETS[req.params.asset];
    if (!asset) return next();
    return sendFileWithCache(res, path.join(SWAGGER_UI_DIR, asset), STATIC_CACHE_CONTROL);
  });

  app.use(express.static(PUBLIC_DIR, STATIC_OPTIONS));

  // A página de documentação vive em public/src/page/documentacao.html e usa
  // caminhos relativos (../css, ../js, ../img, ../../index.html). Servi-la em
  // /docs mantém a URL estável e exige os aliases abaixo para que esses
  // caminhos continuem resolvendo a partir da raiz.
  app.get('/docs', (req, res) => {
    return sendFileWithCache(
      res,
      path.join(PUBLIC_DIR, 'src', 'page', 'documentacao.html'),
      HTML_CACHE_CONTROL
    );
  });

  app.use('/css', express.static(path.join(PUBLIC_DIR, 'src', 'css'), STATIC_OPTIONS));
  app.use('/js', express.static(path.join(PUBLIC_DIR, 'src', 'js'), STATIC_OPTIONS));
  app.use('/img', express.static(path.join(PUBLIC_DIR, 'src', 'img'), STATIC_OPTIONS));

  // 7. Middlewares de Parse (limite de 100 KB documentado em docs/responses.md).
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));

  // 8. Logger
  app.use(middleware.logger);

  // 9. Health check operacional. Fica fora de /api e, portanto, não é afetado
  // pelo rate limiter destinado às rotas de dados.
  app.get('/health', (req, res) => {
    return res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        version,
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
      }
    });
  });

  // 10. Rotas da API
  app.use('/api', routes);

  // 11. Tratamento de Erros (404 e Erros Internos)
  app.use(middleware.notFound);
  app.use(middleware.errorHandler);

  return app;
};

module.exports = createApp;
module.exports.DEFAULT_RATE_LIMIT = DEFAULT_RATE_LIMIT;
