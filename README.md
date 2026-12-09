# Service API

Aplicação full-stack para gerenciamento interno de serviços, tarefas, usuários e notas. O projeto combina uma API REST em Node.js/Express com uma interface React, persistência PostgreSQL, cache Redis e ambiente conteinerizado com Docker Compose.

O sistema foi desenvolvido como projeto prático de engenharia de software, com foco em arquitetura modular, regras de negócio, autenticação, autorização, tipagem, organização do código e experiência de uso.

<p align="center">
  <img src="docs/images/Captura%20de%20tela%202026-12-09%20185503.png" alt="Dashboard da Service API" width="100%" />
</p>

## Índice

- [Visão geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Screenshots](#screenshots)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Autenticação e segurança](#autenticação-e-segurança)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Executar localmente](#executar-localmente)
- [Comandos úteis](#comandos-úteis)
- [Documentação](#documentação)
- [Status do projeto](#status-do-projeto)

## Visão geral

A Service API representa um workspace de uma equipe. Administradores gerenciam usuários e serviços, organizam tarefas, definem a visibilidade por perfil e acompanham o andamento pelo dashboard. Os usuários acessam os recursos permitidos para seu papel e podem manter suas próprias informações e notas.

A aplicação possui interface web responsiva e API REST separada, com validação de dados, tratamento centralizado de erros e persistência relacional.

## Funcionalidades

### Autenticação e perfil
- Login com email e senha.
- Autenticação por JWT.
- Consulta e edição do próprio perfil.
- Encerramento de sessão e tratamento de sessão expirada.
- Controle de acesso baseado em papéis (RBAC).

### Usuários
- Cadastro, consulta, edição e exclusão administrativa.
- Filtros por nome, email e papel.
- Proteção para impedir que o administrador remova a própria conta ou altere o próprio papel.
- Edição do próprio nome, email e senha.

### Serviços
- Criação e gerenciamento de serviços.
- Acompanhamento de status.
- Definição do responsável pela criação.
- Configuração de visibilidade por papel.
- Listagem com filtros e paginação.

### Tarefas
- Criação de tarefas vinculadas a serviços.
- Atribuição a usuários.
- Definição de prazo, status e observações.
- Controle de visibilidade por papel, respeitando também a visibilidade do serviço.
- Atualização e acompanhamento do progresso.

### Notas
- Criação, edição e exclusão de notas.
- Notas vinculadas a usuários, serviços ou tarefas.
- Filtros e paginação.
- Acesso às notas conforme as regras de propriedade e autorização.

### Dashboard
- Visão resumida dos serviços e tarefas por status.
- Acompanhamento de itens recentes.
- Cache de consultas com Redis e invalidação após operações que alteram os dados apresentados.

## Screenshots

As imagens abaixo mostram os principais fluxos da interface.

### Login
![Tela de login](docs/images/Captura%20de%20tela%202026-12-09%20185434.png)

### Dashboard
![Dashboard](docs/images/Captura%20de%20tela%202026-12-09%20185503.png)

### Serviços
![Listagem de serviços](docs/images/Captura%20de%20tela%202026-12-09%20185522.png)

### Tarefas
![Listagem de tarefas](docs/images/Captura%20de%20tela%202026-12-09%20185553.png)

### Notas
![Listagem de notas](docs/images/Captura%20de%20tela%202026-12-09%20185610.png)

### Usuários
![Gerenciamento de usuários](docs/images/Captura%20de%20tela%202026-12-09%20185623.png)

### Meu perfil
![Página de perfil](docs/images/Captura%20de%20tela%202026-12-09%20185638.png)

## Tecnologias

| Área | Tecnologias |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui, Radix UI, TanStack Query, React Router, Axios |
| Backend | Node.js 24, Express 5, TypeScript |
| Banco de dados | PostgreSQL 17, Prisma ORM 7 |
| Cache | Redis 8 |
| Autenticação | JSON Web Token (JWT), bcrypt |
| Validação | Zod |
| Testes | Jest, ts-jest, Supertest |
| Qualidade | ESLint, TypeScript |
| Infraestrutura local | Docker, Docker Compose |

## Arquitetura

### Backend

A API é organizada por módulos e camadas. Cada módulo mantém seus arquivos de rotas, controller, service, repository e schema.

```text
HTTP Request
    |
    v
Routes / Middleware
    |
    v
Controller  -> valida entrada e monta resposta HTTP
    |
    v
Service     -> aplica regras de negócio e autorização
    |
    v
Repository  -> executa operações de persistência
    |
    v
PostgreSQL (Prisma)
```

O Redis é utilizado para armazenar resultados de consultas do dashboard, reduzindo leituras repetidas no banco. As operações relevantes invalidam o cache para evitar a apresentação de dados desatualizados.

### Frontend

A interface é organizada por módulos de domínio, com páginas, componentes, tipos, APIs e hooks. O TanStack Query gerencia o estado assíncrono e o cache das consultas; o React Router controla a navegação e as rotas protegidas.

### API

As rotas de negócio são agrupadas sob o prefixo `/api`:

- `/api/auth`
- `/api/users`
- `/api/services`
- `/api/tasks`
- `/api/notes`
- `/api/dashboard`

Verificações de disponibilidade:

- `GET /health`: confirma que o servidor HTTP está ativo.
- `GET /health/ready`: verifica também a conexão com PostgreSQL e Redis.

## Autenticação e segurança

- Senhas armazenadas com hash bcrypt.
- JWT assinado com segredo configurado por variável de ambiente.
- Validação do token e da versão de sessão do usuário no backend.
- Papéis e permissões carregados do banco de dados, evitando confiar em permissões antigas contidas no token.
- Validação de payloads e parâmetros com Zod.
- Headers de segurança com Helmet.
- CORS configurável.
- Rate limiting para limitar requisições.
- Logs HTTP com Pino e ocultação de campos sensíveis, como authorization, cookies, senhas e tokens.
- Tratamento centralizado de erros.

## Estrutura do repositório

```text
services_api/
├── backend/
│   ├── prisma/             # Schema e migrations
│   ├── src/
│   │   ├── config/         # Ambiente, Prisma, Redis, logs e erros
│   │   ├── middlewares/    # Autenticação e middlewares
│   │   ├── modules/        # auth, users, services, tasks, notes, dashboard
│   │   ├── routes/         # Registro das rotas
│   │   ├── shared/
│   │   └── tests/          # Seeds e testes
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/            # Cliente HTTP e configuração
│   │   ├── components/     # Componentes compartilhados e UI
│   │   ├── modules/        # Módulos por domínio
│   │   ├── pages/
│   │   └── styles/
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── images/             # Capturas de tela da aplicação
│   ├── engineering_handbook.md
│   ├── frontend_guide.md
│   ├── frontend_visual_refinement.md
│   └── overview.md
├── .env.example
└── docker-compose.yml
```

## Executar localmente

O ambiente de desenvolvimento utiliza Docker Compose e sobe frontend, backend, PostgreSQL e Redis.

**Resumo dos passos:**

```bash
# 1. Clonar o repositório
git clone https://github.com/Nicholas1Front/services_api.git
cd services_api

# 2. Criar o arquivo de ambiente
cp .env.example .env

# 3. Construir e iniciar os containers
docker compose up -d --build

# 4. Aplicar migrations
docker compose exec backend npm run prisma:migrate:deploy

# 5. Inserir dados de demonstração (opcional)
docker compose exec backend npm run seed
```

A interface ficará disponível em http://localhost:5173 e a API em http://localhost:3000.

> Antes de iniciar, configure `POSTGRES_PASSWORD` e `JWT_SECRET` no arquivo `.env`. A seed cria credenciais de demonstração fracas e deve ser utilizada somente em banco local descartável.

Para instruções completas, explicação de cada variável, migrations, comandos e solução de problemas, consulte **[Guia do ambiente de desenvolvimento](docs/development_setup.md)**.

## Comandos úteis

Execute os comandos abaixo a partir da raiz do repositório.

| Objetivo | Comando |
| --- | --- |
| Build frontend | `docker compose exec frontend npm run build` |
| Lint frontend | `docker compose exec frontend npm run lint` |
| Build backend | `docker compose exec backend npm run build` |
| Verificar tipos backend | `docker compose exec backend npm run typecheck` |
| Testes backend | `docker compose exec backend npm test` |
| Logs de todos os containers | `docker compose logs -f` |
| Estado dos containers | `docker compose ps` |

Os scripts de build e qualidade exibem mensagens de conclusão quando as etapas terminam sem erros. Consulte o [guia de desenvolvimento](docs/development_setup.md#entendendo-as-mensagens-dos-comandos) para entender cada etapa e suas mensagens.

## Documentação

- [Guia do ambiente de desenvolvimento](docs/development_setup.md) — instalação, variáveis de ambiente, Docker, migrations, seed e comandos.
- [Engineering Handbook](docs/engineering_handbook.md) — arquitetura, padrões de código, fluxo Git e critérios de conclusão.
- [Frontend Guide](docs/frontend_guide.md) — organização e padrões do frontend.
- [Frontend Visual Refinement](docs/frontend_visual_refinement.md) — decisões de refinamento visual, acessibilidade e comportamento.
- [Project Overview](docs/overview.md) — visão funcional e objetivos do projeto.
- [Technical Roadmap](docs/tech_roadmap.md) — planejamento e evolução técnica.

## Status do projeto

A primeira versão funcional contempla autenticação, gerenciamento de usuários, serviços, tarefas e notas, dashboard, cache Redis, interface web e ambiente Docker Compose.

O repositório permanece aberto a melhorias incrementais, correções, testes adicionais e evolução da documentação.

---

Desenvolvido como projeto prático de estudo de backend e desenvolvimento full-stack.
