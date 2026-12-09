# Ambiente de desenvolvimento

Este documento descreve como preparar e executar a aplicação localmente usando Docker Compose. O ambiente contém frontend, backend, PostgreSQL e Redis.

## 1. Pré-requisitos

- Git.
- Docker Desktop com Docker Compose v2 habilitado (no Windows, preferencialmente com backend WSL 2).
- Navegador atualizado.
- Node.js 24 ou superior somente se desejar executar ferramentas Node diretamente fora dos containers. O ambiente Docker já utiliza Node 24.

Não é necessário instalar PostgreSQL ou Redis na máquina: ambos são executados em containers.

## 2. Clonar o projeto

```bash
git clone https://github.com/Nicholas1Front/services_api.git
cd services_api
```

## 3. Configurar o arquivo .env

Na raiz do repositório, crie seu arquivo local a partir do modelo:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

**Linux / macOS**
```bash
cp .env.example .env
```

Abra o `.env` e substitua os valores de exemplo, principalmente a senha do PostgreSQL e o segredo JWT. Gere um segredo aleatório com pelo menos 32 caracteres:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Copie o resultado para `JWT_SECRET`. Gere um segundo valor, independente, para `POSTGRES_PASSWORD` (a saída base64url também é adequada para a URL de conexão montada pelo Compose):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Não compartilhe esses valores, não os envie ao Git e não reutilize os segredos de desenvolvimento em produção.

### Variáveis do .env

| Variável | Obrigatória | Finalidade |
| --- | --- | --- |
| `POSTGRES_USER` | Sim | Usuário criado no container PostgreSQL. |
| `POSTGRES_PASSWORD` | Sim | Senha desse usuário. O Compose exige que esteja definida. Prefira caracteres URL-safe, pois o valor é interpolado na URL interna do PostgreSQL. |
| `POSTGRES_DB` | Sim | Nome do banco criado pelo PostgreSQL. |
| `JWT_SECRET` | Sim | Segredo usado para assinar e validar JWT. Deve possuir no mínimo 32 caracteres. |
| `CORS_ORIGIN` | Não | Origem permitida pelo CORS. Padrão: `http://localhost:5173`. |
| `LOG_LEVEL` | Não | Nível dos logs Pino: `fatal`, `error`, `warn`, `info`, `debug`, `trace` ou `silent`. Padrão: `info`. |
| `PORT` | Não | Porta do servidor quando executado fora do Compose. No Compose, o backend recebe `3000` explicitamente. |

### Variáveis internas dos containers

O backend também valida `DATABASE_URL` e `REDIS_URL`, mas você não precisa cadastrá-las no arquivo raiz `.env` para o fluxo Docker Compose. O próprio `docker-compose.yml` monta:

- `DATABASE_URL`: conexão PostgreSQL usando o hostname interno `postgres`.
- `REDIS_URL`: conexão Redis usando o hostname interno `redis`.
- `NODE_ENV`: definido como `development` no container do backend.
- `VITE_API_URL`: definido como `http://localhost:3000` no container do frontend.

O frontend é servido no navegador e, por isso, utiliza o endereço público local `localhost:3000` para chamar a API; já o backend utiliza os nomes dos serviços Docker para acessar o banco e o Redis.

> **Importante:** não coloque aspas desnecessárias nos valores do arquivo `.env`. O arquivo real `.env` é ignorado pelo Git; mantenha apenas valores fictícios no `.env.example`.

## 4. Construir e iniciar os containers

Na raiz do projeto:

```bash
docker compose up -d --build
```

O comando constrói as imagens e inicia os quatro serviços:

| Serviço | Função | Endereço local |
| --- | --- | --- |
| `frontend` | Interface React + Vite | http://localhost:5173 |
| `backend` | API Express | http://localhost:3000 |
| `postgres` | Banco de dados PostgreSQL | localhost:5432 |
| `redis` | Cache | localhost:6379 |

O PostgreSQL e o Redis possuem healthchecks. O backend aguarda ambos estarem saudáveis antes de iniciar.

Confira o estado dos containers:

```bash
docker compose ps
```

## 5. Aplicar as migrations

Com os containers em execução, aplique as migrations versionadas no repositório:

```bash
docker compose exec backend npm run prisma:migrate:deploy
```

Esse comando cria/atualiza as tabelas do banco de acordo com as migrations já existentes. Ele é indicado para preparar um banco novo ou aplicar migrations já criadas.

Quando você alterar o `schema.prisma` durante o desenvolvimento e precisar criar uma nova migration, utilize:

```bash
docker compose exec backend npm run prisma:migrate:dev -- --name nome_da_migration
```

Substitua `nome_da_migration` por uma descrição curta, por exemplo `add_task_priority`. Revise e versione os arquivos gerados em `backend/prisma/migrations`.

## 6. Popular o banco com dados de desenvolvimento

Para criar os usuários, serviços, tarefas e notas de demonstração:

```bash
docker compose exec backend npm run seed
```

A seed utiliza operações de upsert e pode redefinir os dados das contas de demonstração. Execute somente em um banco de desenvolvimento descartável, nunca em produção.

**Contas criadas pela seed:**

| Perfil | Email | Senha |
| --- | --- | --- |
| Administrador | `admin@gmail.com` | `1234567` |
| Desenvolvedor | `developer@gmail.com` | `12345678` |
| Designer | `designer@gmail.com` | `12345678` |
| QA | `qa@gmail.com` | `12345678` |

Essas credenciais são públicas e exclusivamente destinadas ao ambiente local. Altere-as antes de qualquer uso compartilhado.

## 7. Acessar e verificar a aplicação

- Interface: http://localhost:5173
- Healthcheck simples da API: http://localhost:3000/health
- Verificação de prontidão (PostgreSQL + Redis): http://localhost:3000/health/ready

O endpoint `/health` confirma que o servidor HTTP está respondendo. O endpoint `/health/ready` também verifica as conexões com o banco e o Redis.

## 8. Comandos úteis

Execute os comandos a partir da raiz, indicando o container correspondente.

### Frontend

| Comando | O que faz |
| --- | --- |
| `docker compose exec frontend npm run build` | Verifica os projetos TypeScript e gera a versão de produção com Vite. |
| `docker compose exec frontend npm run lint` | Executa ESLint em todo o frontend. |
| `docker compose exec frontend npm run dev` | Inicia o servidor Vite dentro do container. Normalmente já está iniciado pelo Compose. |
| `docker compose exec frontend npm run preview` | Inicia a pré-visualização local de uma build já gerada. |

### Backend

| Comando | O que faz |
| --- | --- |
| `docker compose exec backend npm run build` | Gera o Prisma Client e compila o backend TypeScript para `dist/`. |
| `docker compose exec backend npm run typecheck` | Gera o Prisma Client e verifica os tipos sem emitir arquivos JavaScript. |
| `docker compose exec backend npm test` | Executa a suíte Jest em sequência. |
| `docker compose exec backend npm run prisma:generate` | Gera o Prisma Client a partir do schema atual. |
| `docker compose exec backend npm run prisma:studio` | Abre o Prisma Studio para inspecionar os dados. |
| `docker compose exec backend npm run seed` | Insere/atualiza os dados de demonstração. |

### Logs e estado dos serviços

```bash
# Todos os serviços
docker compose logs -f

# Apenas backend
docker compose logs -f backend

# Apenas frontend
docker compose logs -f frontend

# Banco e cache
docker compose logs -f postgres redis

# Estado dos containers
docker compose ps
```

Para interromper os containers sem apagar os dados:

```bash
docker compose down
```

Para reconstruir as imagens depois de alterações em dependências ou Dockerfiles:

```bash
docker compose up -d --build
```

> **Atenção:** `docker compose down -v` também remove os volumes, incluindo o volume persistente do PostgreSQL. Isso apaga o banco local. Utilize somente quando realmente desejar reiniciar o banco do zero.

## 9. Entendendo as mensagens dos comandos

Os scripts exibem mensagens de confirmação somente depois que a etapa correspondente termina com código de sucesso.

- **Frontend `build`:** primeiro executa `tsc -b`. Se essa etapa passar, informa que não foram encontrados erros de TypeScript; depois executa `vite build` e confirma a geração dos arquivos de produção.
- **Frontend `lint`:** executa ESLint. A mensagem final indica que o comando terminou sem erros bloqueantes. Avisos eventualmente exibidos pelo ESLint continuam visíveis e devem ser avaliados.
- **Backend `typecheck`:** gera o Prisma Client e executa `tsc --noEmit`. Nenhum JavaScript é emitido.
- **Backend `build`:** gera o Prisma Client e compila o TypeScript para `backend/dist`.
- **Backend `test`:** Jest apresenta o resultado das suítes e dos testes. A mensagem final só aparece quando o processo termina sem falhas.

Se um comando falhar, o processo é interrompido e o npm retorna código de saída diferente de zero. Portanto, a mensagem de sucesso não será exibida após uma falha.

## 10. Solução de problemas

### Container não inicia

```bash
docker compose ps
docker compose logs backend
```

Confira também se as portas `3000`, `5173`, `5432` e `6379` não estão ocupadas por outros processos.

### Erro de variável de ambiente

Confira se o arquivo `.env` está na raiz e se `POSTGRES_PASSWORD` e `JWT_SECRET` foram preenchidos. O segredo JWT deve ter pelo menos 32 caracteres.

### Backend não conecta ao PostgreSQL ou Redis

Confira se os serviços estão saudáveis:

```bash
docker compose ps
docker compose logs postgres redis
```

Dentro da rede Docker, os hostnames são `postgres` e `redis`; não substitua esses nomes por `localhost` nas URLs internas.

### Alterações no Prisma não aparecem

Depois de alterar o schema, gere uma migration com `prisma:migrate:dev`. O script de desenvolvimento e os scripts de build/typecheck também geram o Prisma Client, mas não substituem a aplicação das migrations.

### Dependências foram alteradas

Reconstrua os containers para reinstalar as dependências conforme os arquivos de lock:

```bash
docker compose up -d --build
```

---

Para informações sobre arquitetura e decisões técnicas, consulte o [Engineering Handbook](engineering_handbook.md), o [Frontend Guide](frontend_guide.md) e o [Project Overview](overview.md).
