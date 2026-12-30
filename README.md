# 🦖 DinoAtlas API

<p align="center">
  <strong>Uma API REST para dados paleontológicos</strong><br>
  <em>Back-End • Source-available • Em evolução</em>
</p>

<p align="center">
  <a href="https://github.com/Dferreiraz/DinoAtlasAPI/actions/workflows/ci.yml">
    <img src="https://github.com/Dferreiraz/DinoAtlasAPI/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI">
  </a>
  <img src="https://img.shields.io/badge/Version-2.5.1-blue" alt="Version 2.5.1">
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20.0.0-green" alt="Node.js >=20.0.0">
  <img src="https://img.shields.io/badge/Express-4.x-black" alt="Express">
  <img src="https://img.shields.io/badge/Testes-999%20passando-brightgreen" alt="999 testes">
  <img src="https://img.shields.io/badge/Cobertura-~99.6%25-brightgreen" alt="Cobertura ~99.6%">
  <img src="https://img.shields.io/badge/OpenAPI-3.0.3-6BA539" alt="OpenAPI 3.0.3">
  <img src="https://img.shields.io/badge/Status-Em%20desenvolvimento-orange" alt="Status">
  <img src="https://img.shields.io/badge/License-PolyForm%20Noncommercial%201.0.0-yellow" alt="License: PolyForm Noncommercial 1.0.0">
</p>

<p align="center">
  • <a href="#-sobre-o-projeto">Sobre</a> •
  <a href="#-screenshots">Screenshots</a> •
  <a href="#-api-online">API Online</a> •
  <a href="#-openapi-303">OpenAPI</a> •
  <a href="#-como-executar-o-projeto">Como executar</a> •
  <a href="#-testes-cobertura-e-ci">Testes e CI</a> •
  <br>
  • <a href="#-exemplos-de-endpoints">Endpoints</a> •
  <a href="#-pré-requisitos">Pré-requisitos</a> •
  <a href="#-tecnologias">Tecnologias</a> •
  <a href="#-estrutura-do-projeto">Estrutura</a> •
  <a href="#-como-contribuir">Contribuir</a> •
  <a href="#-autor">Autor</a> •
</p>

---

## 💻 Sobre o projeto

A **DinoAtlas API**, anteriormente conhecida como **DinoAPI** em sua V1.0, evoluiu para se tornar a base de dados central de um futuro ecossistema paleontológico.

Inspirada em APIs públicas como a **PokeAPI**, a DinoAtlas tem como objetivo disponibilizar dados estruturados sobre dinossauros e outros elementos relacionados à paleontologia através de uma **API REST**.

O projeto foi desenvolvido utilizando **Node.js** e **Express**, seguindo uma arquitetura modular com separação entre controllers, routes, middleware, database e utilities.

Atualmente, os dados são armazenados em arquivos **JSON**, permitindo uma estrutura simples, organizada e de fácil manutenção.

A base de dados conta atualmente com **100 dinossauros cadastrados, todos com imagens associadas**, **100 descobertas**, **100 registros de mídia**, **46 formações geológicas**, **8 clados**, **25 famílias taxonômicas** (16 nomes únicos e 9 IDs legados preservados por compatibilidade), **17 países**, **7 continentes** e **13 museus**.

A API expõe **36 endpoints `GET`** sob `/api` (além do health check operacional `GET /health`), documentados na página pública `/docs`, na Swagger UI auto-hospedada `/swagger` e no contrato [`docs/openapi.yaml`](docs/openapi.yaml). A suíte possui **39 suítes e 999 testes**, com cobertura de aproximadamente **99,6%**.

### 🎯 Objetivos do projeto

A DinoAtlas foi criada com os seguintes objetivos:

- Fornecer dados paleontológicos estruturados para aplicações externas;
- Praticar desenvolvimento Back-End e arquitetura de APIs REST;
- Trabalhar com filtros, paginação e ordenação de dados;
- Desenvolver uma estrutura modular e escalável;
- Criar um projeto source-available para portfólio;
- Servir futuramente como base para outros projetos do ecossistema DinoAtlas;
- Continuar expandindo a base de dados paleontológica.

---

## 📸 Screenshots

### Documentação pública (`/docs`)

![Página de documentação pública da DinoAtlas API em /docs](docs/screenshots/docs-overview.png)

### Recursos e endpoints (`/docs#recursos-endpoints`)

![Seção de recursos e endpoints da documentação com os 36 endpoints GET](docs/screenshots/docs-endpoints.png)

### Resposta real da API (`GET /api/dinosaurs/1`)

![Resposta JSON de GET /api/dinosaurs/1 com os 32 campos retornados](docs/screenshots/api-response.png)

---

## ⚙️ Funcionalidades

### API

- [x] API REST utilizando Node.js e Express
- [x] Estrutura modular com Controllers, Routes e Middleware
- [x] Base de dados utilizando arquivos JSON
- [x] Consulta de dinossauros
- [x] Busca por ID
- [x] Busca por nome
- [x] Busca por nome sem diferenciação entre maiúsculas e minúsculas
- [x] Filtros por características
- [x] Filtros por período
- [x] Filtros por dieta
- [x] Filtros por clado
- [x] Paginação de resultados
- [x] Ordenação de resultados
- [x] Respostas padronizadas em JSON
- [x] Tratamento global de erros
- [x] Tratamento de rotas inexistentes (404)
- [x] Documentação da API
- [x] Rate Limiting
- [x] Front-end integrado

### Imagens

- [x] Sistema de imagens
- [x] Imagem principal das espécies
- [x] Thumbnails
- [x] Créditos das imagens
- [x] Informações de licença
- [x] Endpoint específico para imagens
- [x] Associação de imagens aos dinossauros
- [x] 100 dinossauros com imagens cadastradas

---

## 🌐 API Online

A DinoAtlas API está disponível para consulta online.

A versão atual do código é **2.5.1**, identificada pela tag `2.5.1`.

> A publicação de uma release no GitHub não comprova que a instância em produção no Render execute exatamente o commit identificado pela tag. Publicação no GitHub e deploy da API são etapas distintas.

**URL Base:**

```text
https://dinoapi-swg8.onrender.com/api
```

### 📚 Documentação

```text
https://dinoapi-swg8.onrender.com
```

A documentação apresenta os endpoints disponíveis, parâmetros, filtros e informações relacionadas aos recursos da API.

Para consultar o código-fonte e o histórico de versões, acesse as [releases no GitHub](https://github.com/Dferreiraz/DinoAtlasAPI/releases).

---

## 📘 OpenAPI 3.0.3

O contrato OpenAPI da API está versionado em [`docs/openapi.yaml`](./docs/openapi.yaml), na versão **OpenAPI 3.0.3**, correspondente à versão **2.5.1** do projeto.

A especificação cobre:

- os **36 endpoints `GET` sob `/api`** e o endpoint operacional `GET /health`;
- parâmetros de rota, paginação, busca, ordenação e a allowlist completa de filtros de `/api/dinosaurs`;
- schemas das entidades reais da base, incluindo os **28 campos persistidos dos dinossauros** e os quatro campos de imagem injetados na resposta;
- envelopes `success`/`data`/`meta` e metadados de paginação, contagem e relações;
- exemplos representativos nas respostas de sucesso e de erro;
- respostas de erro `400`, `404`, `413`, `429`, `500` e os cabeçalhos `X-Request-Id`, `RateLimit-Policy`, `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` e `Retry-After`;
- nota explícita de que métodos HTTP não suportados retornam `404` (não `405`);
- servidores público e local, sem autenticação.

O arquivo pode ser importado em Swagger Editor, Redoc, Postman ou Insomnia, e também é servido diretamente em `/swagger/openapi.yaml`. A Swagger UI auto-hospedada fica em `/swagger` (alias `/swagger/`), com assets locais sem CDN e fora do rate limiter de `/api`. `GET /docs` e `/docs/` continuam servindo a documentação HTML pública. A rota `/api/docs` permanece **inexistente (`404`) de forma deliberada**.

---

## 🗺️ Roadmap

O desenvolvimento da DinoAtlas é dividido em versões, permitindo que a API evolua gradualmente.

### ✅ V2.0 — DinoAtlas

- Nova identidade do projeto
- Nova organização da API
- Reestruturação da arquitetura
- Expansão da base de dados

### ✅ V2.1 — API Estruturada

- Melhorias nos endpoints
- Filtros
- Paginação
- Ordenação
- Tratamento de erros
- Melhor organização dos dados

### ✅ V2.2 — Sistema de Imagens

- Sistema de imagens
- Imagem principal
- Thumbnails
- Créditos
- Licenças
- Relacionamento entre dinossauros e imagens

### ✅ V2.3 — Expansão da API

- Melhorias nos recursos existentes
- Expansão dos endpoints
- Melhorias na estrutura dos dados
- Evolução da documentação

### ✅ V2.4 — Base Expandida

- 100 dinossauros cadastrados
- Imagens para todas as espécies cadastradas
- Sistema de Rate Limiting
- Melhorias gerais na API
- Evolução da documentação

### ✅ V2.5 — Consolidação

**Versão atual do código: 2.5.1.**

- Reorganização interna da arquitetura
- Validação mais rigorosa de IDs, paginação, filtros, busca e ordenação
- Melhorias de segurança e de Content Security Policy (CSP)
- Rate limiting com identificação por `CF-Connecting-IP`
- Health check em `/health` e documentação em `/docs`
- Mudanças de contrato detalhadas no [CHANGELOG](CHANGELOG.md)
- Migração da licença do projeto para PolyForm Noncommercial 1.0.0

### 🔜 Próximas versões

Os próximos passos planejados incluem:

- [ ] Adicionar mais espécies
- [ ] Integração com o ecossistema DinoDex
- [ ] Criar relacionamentos mais complexos entre os dados
- [ ] Expandir informações paleontológicas
- [ ] Melhorar os recursos de busca e consulta
- [ ] Evoluir a estrutura da API para suportar uma base de dados cada vez maior

---

## 🚀 Como executar o projeto

### 1. Clone o repositório

```bash
git clone https://github.com/Dferreiraz/DinoAtlasAPI.git
```

### 2. Entre na pasta

```bash
cd DinoAtlasAPI
```

### 3. Instale as dependências

```bash
npm install
```

### 4. Execute o projeto

Para executar em ambiente de produção:

```bash
npm start
```

Para executar em ambiente de desenvolvimento:

```bash
npm run dev
```

A API estará disponível localmente em:

```text
http://localhost:3000
```

---

## 🧪 Testes, cobertura e CI

A suíte completa utiliza Jest e cobre testes unitários, de integração, de rotas e de integridade dos dados:

```bash
npm test -- --runInBand        # 39 suítes, 999 testes
npm run test:coverage -- --runInBand
```

A cobertura atual é de aproximadamente **99,6%** (99,65% de statements, 92,11% de branches, 100% de functions e 99,64% de lines), com thresholds globais configurados no `jest.config.js`.

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) roda em `push` para `main` e em `pull_request` e executa:

- validação do contrato OpenAPI (`npm run validate:openapi`);
- verificação de sintaxe dos arquivos JS rastreados;
- suíte completa em Node.js `20.x` e `22.x`;
- `npm audit --omit=dev`;
- cobertura com thresholds e publicação do artefato `coverage/`.

---

## 📌 Exemplos de Endpoints

### Informações e metadados da API

```http
GET /api
```

### Health check operacional

```http
GET /health
```

### Estatísticas da base

```http
GET /api/statistics
```

### Listar dinossauros

```http
GET /api/dinosaurs
```

O endpoint suporta recursos como paginação, filtros e ordenação.

### Buscar dinossauro por ID

```http
GET /api/dinosaurs/1
```

### Buscar dinossauro por nome

```http
GET /api/dinosaurs/name/Tyrannosaurus
```

### Imagens de um dinossauro

```http
GET /api/dinosaurs/:id/images
```

### Imagens

```http
GET /api/images
```

### Documentação completa

A documentação detalhada dos endpoints está disponível em:

```text
/docs
```

Também é possível acessar a documentação online através do deploy da API:

```text
https://dinoapi-swg8.onrender.com/docs
```

A documentação complementar fica em [`docs/`](./docs):

- [Contrato OpenAPI 3.0.3](docs/openapi.yaml)
- [Endpoints](docs/endpoints.md)
- [Filtros, busca e validação](docs/filters.md)
- [Respostas e códigos HTTP](docs/responses.md)
- [Integridade dos dados](docs/data-integrity.md)
- [Banco de dados](docs/database.md)
- [Operação e deploy](docs/operations.md)

---

## 📋 Pré-requisitos

Antes de começar, você precisará ter instalado em sua máquina:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) **>= 20.0.0** (conforme `engines.node` do `package.json`)
- [Visual Studio Code](https://code.visualstudio.com/)

---

## 🛠 Tecnologias

As seguintes tecnologias e ferramentas foram utilizadas no desenvolvimento do projeto:

### Back-End

- **Node.js**
- **Express**
- **JavaScript**
- **CommonJS**
- **JSON Database**
- **REST API**

### Ferramentas

- **Git**
- **GitHub**
- **Visual Studio Code**
- **NPM**
- **Nodemon**

---

## 📂 Estrutura do projeto

```text
DinoAtlas API
│
├── .github/
│   └── workflows/
│       └── ci.yml         # Sintaxe, testes em Node 20/22, audit e cobertura
│
├── docs/
│   ├── openapi.yaml       # Contrato OpenAPI 3.0.3
│   ├── screenshots/       # Capturas de /docs e de resposta real da API
│   └── ...                # Endpoints, filtros, respostas, banco e integridade
│
├── public/                # Arquivos estáticos, front-end e HTML da Swagger UI
│   └── swagger/           # Página e inicialização local da Swagger UI
│
├── scripts/
│   └── validate-openapi.js # Validação do contrato OpenAPI (npm run validate:openapi)
│
├── server/
│   ├── controllers/       # Lógica de processamento e respostas
│   ├── database/          # Arquivos JSON com dados paleontológicos
│   ├── middleware/        # Middlewares, erros e rotas não encontradas
│   ├── repositories/      # Cache e acesso centralizado aos arquivos JSON
│   ├── routes/            # Definição dos endpoints
│   ├── utils/             # Funções auxiliares
│   ├── app.js             # Instância padrão da aplicação
│   └── createApp.js       # Fábrica da aplicação Express
│
├── tests/                 # Testes unitários, de integração e de dados
├── package.json
├── README.md
└── server.js              # Ponto de entrada e encerramento gracioso
```

---

## 💪 Como contribuir

Contribuições são bem-vindas!

### 1. Faça um fork do projeto

### 2. Crie uma nova branch

```bash
git checkout -b minha-feature
```

### 3. Faça suas alterações

Implemente sua melhoria, correção ou nova funcionalidade.

### 4. Crie um commit

```bash
git commit -m "feat: nova funcionalidade"
```

### 5. Envie sua branch

```bash
git push origin minha-feature
```

Depois, abra um **Pull Request** para o repositório principal.

Antes de contribuir, consulte a licença e as condições de uso descritas neste README, no arquivo [LICENSE](./LICENSE) e em [docs/licensing.md](./docs/licensing.md).

---

## 🦸 Autor

Desenvolvido por **Davi Ferreira**.

<a href="https://br.linkedin.com/in/davirobertoferreira">
  <img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn">
</a>

<a href="https://github.com/Dferreiraz">
  <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub">
</a>

---

## 📄 Licença

A DinoAtlas API é distribuída sob a **PolyForm Noncommercial License 1.0.0**, uma licença source-available para uso não comercial.

O uso comercial depende de autorização expressa e por escrito do titular.

- [LICENSE](./LICENSE) — Texto integral da licença.
- [NOTICE](./NOTICE) — Avisos de copyright e atribuição.
- [docs/licensing.md](./docs/licensing.md) — Política de licenciamento, permissões e escopo por componente.

O projeto não é classificado como Open Source segundo a definição da OSI.
