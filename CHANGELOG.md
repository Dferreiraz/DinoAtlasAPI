# Changelog

Todas as mudanças relevantes deste projeto são registradas neste arquivo.

## [2.5.1] — Pós-2.5.0

Mudanças incorporadas após a publicação da release `2.5.0`, consolidadas na versão `2.5.1`. O campo `version` em `package.json`, o contrato `docs/openapi.yaml`, o README e a documentação pública foram alinhados a `2.5.1`; o contrato HTTP dos 36 endpoints `GET` sob `/api`, `GET /health` e `/docs` foi preservado, e `/api/docs` continua retornando `404` de forma deliberada.

### PR #20 — `fix/audit-hardening-and-ci` (merge `fe3f5ed`, commit `7105b4b`)

#### Correções e endurecimento

- Validação estrita de entrada centralizada em `server/utils/validation.js`, com allowlists explícitas para filtros relacionais, filtros numéricos de faixa, igualdade exata de IDs, medidas e textos, e campos de ordenação realmente existentes em `dinosaurs.json`.
- Parâmetros sintaticamente inválidos, repetidos ou enviados como array/objeto retornam `400`; parâmetros desconhecidos continuam ignorados por compatibilidade, inclusive nomes arbitrários terminados em `Min`/`Max`.
- Comparação numérica de filtros passa a aceitar zeros à esquerda e decimais, sem coerção silenciosa de valores parcialmente numéricos.
- Limite explícito de payload de `100kb` nos parsers JSON e URL-encoded.
- CORS passa a permitir `X-Request-Id` no preflight e a expor `X-Request-Id`, `RateLimit-Policy`, `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` e `Retry-After`.
- Logging de erros sanitiza a URL (sem query string) e evita stack trace em erros operacionais `4xx`; apenas falhas `5xx` preservam a stack nos logs internos.
- Adicionado workflow de CI em `.github/workflows/ci.yml`: verificação de sintaxe, testes em Node.js `20.x` e `22.x`, `npm audit --omit=dev`, cobertura e publicação do artefato `coverage/`.
- Configuração do Jest passa a coletar cobertura também de `app.js` e `createApp.js`, com thresholds globais de 95% para statements, 85% para branches e 95% para functions e lines.
- Documentação (`endpoints`, `filters`, `operations`, `responses`, `database` e página `/docs`) e testes unitários/de integração atualizados para o novo contrato de validação.

### PR #21 — `fix/paleontological-data-integrity` (merge `8bd0165`, commit `3ad259e`)

#### Integridade dos dados paleontológicos

- Adicionados os clados reais `Tetanurae` (ID 6), `Ceratosauria` (ID 7) e `Diplodocoidea` (ID 8), totalizando 8 clados, e corrigidos 73 `cladeId` e 11 `classificationId` em `dinosaurs.json`.
- Todas as 25 famílias de `families.json` passaram a ter `cladeId` explícito e coerente; os IDs legados `2` a `10` foram preservados por compatibilidade, mantendo as 9 duplicidades de nomes documentadas na allowlist.
- Resolvidas as 42 exceções de formação (29 referências órfãs, 9 divergências de período e 4 de país) com 30 novas formações reais; `formations.json` passou de 16 para 46 registros (IDs 1–46).
- Ajustados 7 `countryId` de dinossauros e o `epochId` de Scelidosaurus, além de corrigidos os vínculos de época compatíveis com o período.
- Listas de pendências de formação na allowlist esvaziadas; permanecem apenas os 9 nomes duplicados de famílias legadas, documentados em `docs/data-integrity.md` e `tests/data/integrity-allowlist.js`.
- Documentação (`docs/data-integrity.md`, `docs/database.md` e `public/src/page/documentacao.html`) atualizada com as contagens de 46 formações, 8 clados e 25 famílias, e testes de integridade ampliados (38 suítes, 979 testes).

### PR atual — `docs/readme-screenshots-and-openapi`

#### Documentação e contrato OpenAPI

- Adicionadas três capturas reais em `docs/screenshots/`: `docs-overview.png` (`/docs`), `docs-endpoints.png` (seção de recursos e endpoints) e `api-response.png` (`GET /api/dinosaurs/1`).
- README atualizado com badges de CI, versão `2.5.0`, Node.js `>=18.18.0`, testes e cobertura; contagens pós-PR #21 (46 formações, 8 clados, 979 testes, 38 suítes e 36 endpoints `GET`), seção de screenshots, seção de OpenAPI, instruções de testes/CI e links para a documentação complementar.
- Criado `docs/openapi.yaml` em OpenAPI `3.0.3` cobrindo os 36 endpoints `GET` sob `/api` e `GET /health`, com parâmetros, allowlist de filtros, paginação, ordenação, schemas das entidades e dos 28 campos persistidos de dinossauros, envelopes de resposta, erros `400`/`404`/`429`/`500` e cabeçalhos `X-Request-Id`, `RateLimit-*` e `Retry-After`.
- Nenhuma alteração de lógica de negócio, rotas existentes, middlewares ou arquivos de `server/database/`; `/api/docs` permanece deliberadamente inexistente (`404`).

### Polimento pós-2.5.1 — `feat/post-v2.5.1-polish`

#### Documentação, Swagger UI e experiência

- Swagger UI auto-hospedada em `/swagger` (alias `/swagger/`), fora de `/api` e sem consumir o rate limiter, com HTML próprio, script externo `/swagger/swagger-init.js`, assets locais de `swagger-ui-dist` (sem CDN) e contrato bruto em `/swagger/openapi.yaml`; `validatorUrl: null` e nenhum `<script>`, `<style>` ou handler inline, preservando a CSP global sem `'unsafe-inline'`.
- `docs/openapi.yaml` ampliado com exemplos representativos nas respostas de sucesso e erro, resposta `413` (`PayloadTooLarge`) com `X-Request-Id` e nota explícita de que métodos não suportados retornam `404` (não `405`), sem alterar o comportamento HTTP.
- Frontend passa a exibir `imageAuthor` e `imageLicense` nos cards e no modal, com texto seguro via `textContent` e fallback para valores nulos/vazios.
- Alinhamento de versão para `2.5.1` em `package.json`, `package-lock.json`, `docs/openapi.yaml`, `README.md`, `CHANGELOG.md` e página `/docs`.
- Dependências de produção e desenvolvimento atualizadas apenas em patches/minors seguros (`express`, `express-rate-limit`, `helmet`, `nodemon`, `supertest`), com `engines.node` em `>=20.0.0` e `swagger-ui-dist` adicionado para auto-hospedar a Swagger UI.
- Novo script `npm run validate:openapi` (YAML, `$refs`, `operationId`s únicos e aderência básica às 36 rotas `/api` + `/health`), executado no workflow de CI.

## [2.5.0] — Publicada

> **Release:** `2.5.0`  
> **Tag Git:** `2.5.0`  
> **Commit da release:** `fb0cd705d274ae24b1d3e1904eaf499ceddc40f4` (`fb0cd70`)  
> **Data da release:** 2026-11-11 (11/11/2026)
>
> **Licença do snapshot da tag:** PolyForm Noncommercial 1.0.0.
>
> **Histórico de licenciamento:** a versão 2.5.0 já havia sido disponibilizada anteriormente sob MIT. O commit `a9cde675870cff57632ee5af4b0c09081c53f625` (`a9cde67`) representa aquele estado funcional, com a correção de privacidade do logger. Posteriormente, a licença do repositório foi migrada para PolyForm Noncommercial 1.0.0, e a tag `2.5.0` foi publicada apontando para o snapshot que contém essa migração.
>
> A alteração de licença não revoga retroativamente as permissões concedidas às cópias anteriormente distribuídas sob MIT. Consulte [docs/licensing.md](docs/licensing.md) para os detalhes.

### Resumo

A `2.5.0` consolida uma rodada de reorganização interna, correções de segurança, melhorias de validação, ampliação da documentação e dos testes e correções e pendências documentadas de integridade dos dados. Ela mantém os endpoints existentes, mas inclui mudanças de contrato que devem ser comunicadas aos consumidores.

### Melhorias

- Reorganização da arquitetura, com separação mais clara entre controllers, routes, repositories, middlewares e utils.
- Repositório JSON centralizado, com cache em memória e índices por ID e agrupados.
- Melhorias no tratamento de erros, com mensagens públicas padronizadas e sem exposição de detalhes internos.
- Validação mais rigorosa de IDs, paginação, filtros, busca e ordenação.
- Melhorias de segurança e de Content Security Policy (CSP), sem `unsafe-inline` para scripts e estilos.
- Novo endpoint de health check em `GET /health`.
- Documentação disponível diretamente em `/docs` e `/docs/`.
- Seleção aleatória uniforme com Fisher–Yates parcial no endpoint `/api/dinosaurs/random`.
- Estatísticas dinâmicas em `/api/statistics`, calculadas a partir dos JSONs.
- Ampliação dos testes automatizados, incluindo integração, unidade e integridade dos dados.
- Atualizações de documentação, correções de integridade dos dados e registro das pendências conhecidas em [`docs/data-integrity.md`](docs/data-integrity.md).

### Breaking Changes

#### 1. Remoção do campo `error` nas respostas de erro

O formato de erro passou a ser:

```json
{
  "success": false,
  "message": "Mensagem pública segura."
}
```

O campo `error`, que antes podia conter detalhes técnicos, foi removido.

**Impacto:** consumidores que liam `response.error` devem passar a utilizar apenas `success` e `message`. Detalhes técnicos continuam disponíveis somente nos logs do servidor.

#### 2. Validação mais rigorosa dos parâmetros

Passam a retornar **400 Bad Request**:

- parâmetros sintaticamente inválidos, como `page=1abc`, `limit=101` e `periodId=1abc`;
- parâmetros repetidos ou enviados em formato de array/objeto;
- campos de ordenação ou filtros não suportados pela allowlist, como `sort=year` e `order=invalido`.

**Impacto:** clientes que dependiam de coerção silenciosa (por exemplo, `parseInt` em valores parcialmente numéricos) passam a receber 400 em vez de uma resposta padrão. Parâmetros desconhecidos arbitrários, como `parametroInexistente=abc`, continuam sendo ignorados; nem todo parâmetro adicional provoca erro.

#### 3. Alteração semântica dos totais em `/api/statistics`

Os campos `totalFamilies`, `totalPeriods`, `totalContinents` e `totalCountries` agora representam o **total de registros das tabelas** de referência, e não a quantidade de valores distintos efetivamente referenciados pelos dinossauros.

O bloco `usage` foi adicionado para expor as quantidades de valores realmente utilizados:

```json
{
  "totalDinosaurs": 100,
  "totalFamilies": 25,
  "totalPeriods": 3,
  "totalContinents": 7,
  "totalCountries": 17,
  "totalDiscoveries": 100,
  "usage": {
    "families": 16,
    "periods": 3,
    "continents": 7,
    "countries": 17
  }
}
```

**Impacto:** consumidores que interpretavam esses totais como “quantidade em uso” devem migrar para os campos correspondentes de `usage`. Os valores numéricos de `totalFamilies` e de outros totais de tabela podem ser maiores que os anteriores porque incluem registros legados.

### Compatibilidade

A `2.5.0` é uma atualização da linha **2.x** com mudanças de contrato. Não há remoção ou renomeação de endpoints, mas as três mudanças acima precisam ser comunicadas aos consumidores antes da adoção da nova versão.

### Rate limiting (AUDIT-002)

- O rate limiter de `/api` passou a identificar clientes públicos exclusivamente por `CF-Connecting-IP`, definido e sobrescrito pela borda Cloudflare gerenciada pela Render.
- `X-Forwarded-For`, `X-Real-IP` e `Forwarded` não são usados como fonte de identidade. `req.ip` também não é usado como fallback.
- `trust proxy` permanece desabilitado (`false`). `trust proxy: 1` identificaria a borda Cloudflare, não o cliente; nenhum valor numérico, `true` ou `*` foi habilitado.
- O valor aceito é normalizado com `ipKeyGenerator`: IPv4 é preservado, IPv4 mapeado ou compatível em IPv6 vira o IPv4 canônico e IPv6 é agrupado em `/56` (clientes do mesmo bloco compartilham o limite).
- Header ausente, vazio, somente com espaços, duplicado ou inválido compartilha a chave `unidentified` (fail-closed). O bucket também é intencional.
- O limite permanece em 100 requisições por IP a cada 15 minutos, com `standardHeaders` habilitado e `legacyHeaders` desabilitado.
- O middleware de request ID passou a rodar antes do rate limiter: respostas `429` incluem `X-Request-Id` e o mesmo ID aparece no log do bloqueio.
- O handler de bloqueio aceita `message` estático ou funcional e usa o `statusCode` configurado na resposta e no log, com fallback para `429`. A produção mantém o status `429` e o corpo público padrão.
- Bloqueios `429` passaram a ser registrados com evento, método, rota sem query string, status, request ID e origem da chave, sem registrar IP, headers completos, tokens, corpo ou dados pessoais.
- Consumidores públicos continuam sem exigir API Key, cadastro ou autenticação.
- O uso de Pseudo IPv4 e de `CF-Connecting-IPv6` ainda não foi validado em staging e não foi implementado.
- O `MemoryStore` do `express-rate-limit` continua local ao processo; um armazenamento compartilhado entre instâncias permanece como **AUDIT-011**.
