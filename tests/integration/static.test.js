const request = require('supertest');
const { createTestApp } = require('../helpers/app');

const app = createTestApp();

describe('Arquivos estáticos e cabeçalhos de segurança', () => {
  describe('Conteúdo público', () => {
    it('GET / serve o index.html', async () => {
      const res = await request(app).get('/');

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/text\/html/);
      expect(res.text).toContain('<html');
      expect(res.text).toContain('DinoAtlas');
    });

    it('GET /src/css/style.css serve o CSS', async () => {
      const res = await request(app).get('/src/css/style.css');

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/text\/css/);
      expect(res.text.length).toBeGreaterThan(0);
    });

    it('GET /src/js/script.js serve o JavaScript', async () => {
      const res = await request(app).get('/src/js/script.js');

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/javascript/);
      expect(res.text.length).toBeGreaterThan(0);
    });

    it('GET /src/page/documentacao.html serve a documentação', async () => {
      const res = await request(app).get('/src/page/documentacao.html');

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(/text\/html/);
    });

    it('arquivo estático inexistente retorna 404 JSON', async () => {
      const res = await request(app).get('/src/img/nao-existe.png');

      expect(res.statusCode).toBe(404);
      expect(res.body).toEqual({
        success: false,
        message: 'Rota não encontrada.'
      });
    });
  });

  describe('Cabeçalhos', () => {
    it('aplica os cabeçalhos do Helmet', async () => {
      const res = await request(app).get('/api/status');

      expect(res.headers['content-security-policy']).toContain("default-src 'self'");
      expect(res.headers['content-security-policy']).toContain('https://res.cloudinary.com');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
      expect(res.headers['referrer-policy']).toBe('no-referrer');
    });

    it('aplica CORS para qualquer origem', async () => {
      const res = await request(app).get('/api/status');

      expect(res.headers['access-control-allow-origin']).toBe('*');
    });

    it('responde ao preflight OPTIONS', async () => {
      const res = await request(app)
        .options('/api/dinosaurs')
        .set('Origin', 'https://example.com')
        .set('Access-Control-Request-Method', 'GET');

      expect([200, 204]).toContain(res.statusCode);
      expect(res.headers['access-control-allow-origin']).toBe('*');
    });

    it('permite X-Request-Id no preflight e o expõe para o navegador', async () => {
      const res = await request(app)
        .options('/api/dinosaurs')
        .set('Origin', 'https://example.com')
        .set('Access-Control-Request-Method', 'GET')
        .set('Access-Control-Request-Headers', 'x-request-id, content-type');

      expect([200, 204]).toContain(res.statusCode);
      expect(res.headers['access-control-allow-origin']).toBe('*');
      expect(res.headers['access-control-allow-headers']).toContain('X-Request-Id');
      expect(res.headers['access-control-allow-headers']).toContain('Content-Type');
      expect(res.headers['access-control-expose-headers']).toContain('X-Request-Id');
    });

    it('expõe X-Request-Id e cabeçalhos de rate limit em respostas CORS', async () => {
      const res = await request(app)
        .get('/api/status')
        .set('Origin', 'https://example.com');

      const exposed = res.headers['access-control-expose-headers'];
      expect(exposed).toContain('X-Request-Id');
      for (const header of [
        'RateLimit-Policy',
        'RateLimit-Limit',
        'RateLimit-Remaining',
        'RateLimit-Reset',
        'Retry-After'
      ]) {
        expect(exposed).toContain(header);
      }
    });

    it('respeita a ordem do express.static antes da rota raiz', async () => {
      const res = await request(app).get('/');
      expect(res.headers['content-type']).toMatch(/text\/html/);
    });
  });

  describe('Compressão HTTP', () => {
    it.each([
      ['/', /text\/html/],
      ['/docs', /text\/html/],
      ['/swagger', /text\/html/],
      ['/src/css/style.css', /text\/css/],
      ['/src/js/script.js', /javascript/],
      ['/swagger/openapi.yaml', /ya?ml/],
      ['/api/status', /application\/json/]
    ])('GET %s responde com Content-Encoding gzip', async (url, contentType) => {
      const res = await request(app)
        .get(url)
        .set('Accept-Encoding', 'gzip');

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toMatch(contentType);
      expect(res.headers['content-encoding']).toBe('gzip');
      expect(res.headers.vary).toMatch(/Accept-Encoding/i);
    });

    it('não recomprime imagens WebP otimizadas', async () => {
      for (const url of ['/src/img/hero-skull.webp', '/src/img/dinoatlasapi_logo.webp']) {
        const res = await request(app)
          .get(url)
          .set('Accept-Encoding', 'gzip');

        expect(res.statusCode).toBe(200);
        expect(res.headers['content-encoding']).toBeUndefined();
      }
    });

    it('não comprime quando o cliente não aceita gzip', async () => {
      const res = await request(app)
        .get('/src/css/style.css')
        .set('Accept-Encoding', 'identity');

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-encoding']).toBeUndefined();
    });
  });

  describe('Cache-Control', () => {
    it.each(['/', '/docs', '/swagger'])('HTML em %s usa no-cache', async (url) => {
      const res = await request(app).get(url);

      expect(res.statusCode).toBe(200);
      expect(res.headers['cache-control']).toBe('no-cache');
    });

    it.each([
      '/src/css/style.css',
      '/src/js/script.js',
      '/src/img/hero-skull.webp',
      '/src/img/dinoatlasapi_logo.webp',
      '/swagger/openapi.yaml'
    ])('estático sem hash em %s usa cache moderado com ETag', async (url) => {
      const res = await request(app).get(url);

      expect(res.statusCode).toBe(200);
      expect(res.headers['cache-control']).toBe('public, max-age=3600');
      expect(res.headers.etag).toBeDefined();
    });

    it('respeita ETag com 304 em revalidação condicional de imagem WebP', async () => {
      const first = await request(app).get('/src/img/hero-skull.webp');
      const etag = first.headers.etag;

      const cached = await request(app)
        .get('/src/img/hero-skull.webp')
        .set('If-None-Match', etag);

      expect(cached.statusCode).toBe(304);
      expect(cached.headers.etag).toBe(etag);
    });
  });
});
