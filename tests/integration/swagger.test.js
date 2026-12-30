const request = require('supertest');
const yaml = require('js-yaml');
const { createTestApp, createRateLimitedApp } = require('../helpers/app');
const packageJson = require('../../package.json');
const routes = require('../../server/routes');
const { countGetRoutes } = require('../../server/utils/endpoints');

const app = createTestApp();

const INLINE_HANDLER = /\son[a-z]+\s*=/i;
const INLINE_STYLE = /\sstyle\s*=/i;
const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>/i;
const INLINE_STYLE_BLOCK = /<style[\s>]/i;

describe('Swagger UI auto-hospedada em /swagger', () => {
  describe('Página', () => {
    it.each(['/swagger', '/swagger/'])('GET %s retorna HTML local', async (url) => {
      const res = await request(app).get(url);

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/text\/html/);
      expect(res.text).toContain('id="swagger-ui"');
      expect(res.text).toContain('href="/swagger/swagger-ui.css"');
      expect(res.text).toContain('src="/swagger/swagger-ui-bundle.js"');
      expect(res.text).toContain('src="/swagger/swagger-ui-standalone-preset.js"');
      expect(res.text).toContain('src="/swagger/swagger-init.js"');
    });

    it('não usa CDN, scripts, estilos, handlers ou tags inline', async () => {
      const res = await request(app).get('/swagger');

      expect(res.text).not.toMatch(/https?:\/\//i);
      expect(res.text).not.toMatch(INLINE_HANDLER);
      expect(res.text).not.toMatch(INLINE_STYLE);
      expect(res.text).not.toMatch(INLINE_SCRIPT);
      expect(res.text).not.toMatch(INLINE_STYLE_BLOCK);
    });

    it('preserva a CSP restritiva sem unsafe-inline', async () => {
      const res = await request(app).get('/swagger');
      const csp = res.headers['content-security-policy'];

      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("script-src 'self'");
      expect(csp).toContain("style-src 'self'");
      expect(csp).not.toContain("'unsafe-inline'");
    });

    it('HEAD /swagger responde com HTML', async () => {
      const res = await request(app).head('/swagger');

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/text\/html/);
    });

    it('asset desconhecido em /swagger retorna 404 JSON', async () => {
      const res = await request(app).get('/swagger/package.json');

      expect(res.statusCode).toBe(404);
      expect(res.body).toEqual({
        success: false,
        message: 'Rota não encontrada.'
      });
    });

    it('não interfere em /docs, /api/docs ou no contrato de 36 rotas GET', async () => {
      const docs = await request(app).get('/docs');
      const apiDocs = await request(app).get('/api/docs');

      expect(docs.statusCode).toBe(200);
      expect(docs.headers['content-type']).toMatch(/text\/html/);
      expect(apiDocs.statusCode).toBe(404);
      expect(apiDocs.body).toEqual({
        success: false,
        message: 'Rota não encontrada.'
      });
      expect(countGetRoutes(routes.stack)).toBe(36);
    });
  });

  describe('Assets locais', () => {
    it.each([
      ['/swagger/swagger-ui.css', /text\/css/],
      ['/swagger/swagger-ui-bundle.js', /javascript/],
      ['/swagger/swagger-ui-standalone-preset.js', /javascript/],
      ['/swagger/swagger-init.js', /javascript/],
      ['/swagger/favicon-16x16.png', /image\/png/],
      ['/swagger/favicon-32x32.png', /image\/png/]
    ])('GET %s responde 200', async (url, contentType) => {
      const res = await request(app).get(url);

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(contentType);
    });

    it('o script de inicialização aponta para o contrato local e desativa validação externa', async () => {
      const res = await request(app).get('/swagger/swagger-init.js');

      expect(res.text).toContain('url: "/swagger/openapi.yaml"');
      expect(res.text).toContain('validatorUrl: null');
      expect(res.text).not.toMatch(/https?:\/\//i);
    });
  });

  describe('Contrato bruto', () => {
    it('GET /swagger/openapi.yaml serve o YAML versionado', async () => {
      const res = await request(app).get('/swagger/openapi.yaml');

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/ya?ml/);
      expect(res.text).toContain('openapi: 3.0.3');
    });

    it('o YAML é válido, está alinhado ao package.json e cobre 37 operações GET', async () => {
      const res = await request(app).get('/swagger/openapi.yaml');
      const spec = yaml.load(res.text);
      const paths = Object.keys(spec.paths);
      const apiPaths = paths.filter((path) => path === '/api' || path.startsWith('/api/'));

      expect(spec.openapi).toBe('3.0.3');
      expect(spec.info.version).toBe(packageJson.version);
      expect(apiPaths).toHaveLength(36);
      expect(paths).toContain('/health');
      expect(paths).toHaveLength(37);

      for (const path of paths) {
        const operation = spec.paths[path].get;
        expect(operation.responses['413']).toBeDefined();
      }

      const payloadTooLarge = spec.components.responses.PayloadTooLarge;
      expect(payloadTooLarge.headers['X-Request-Id']).toBeDefined();
      expect(payloadTooLarge.content['application/json'].example).toEqual({
        success: false,
        message: 'Payload muito grande.'
      });
    });
  });

  describe('Fora do rate limiter de /api', () => {
    it('requisições a /swagger não consomem a cota de /api', async () => {
      const limitedApp = createRateLimitedApp({ max: 1 });

      for (let i = 0; i < 3; i += 1) {
        const swagger = await request(limitedApp).get('/swagger');
        expect(swagger.statusCode).toBe(200);
      }

      const contract = await request(limitedApp).get('/swagger/openapi.yaml');
      expect(contract.statusCode).toBe(200);

      const firstApi = await request(limitedApp).get('/api');
      expect(firstApi.statusCode).toBe(200);

      const secondApi = await request(limitedApp).get('/api');
      expect(secondApi.statusCode).toBe(429);
    });
  });
});
