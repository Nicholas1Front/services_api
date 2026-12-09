# Frontend Guide

> **Projeto:** Service API  
> **Objetivo:** Definir a organização, os padrões técnicos e a direção visual do frontend antes do início da implementação.

Este documento deve ser consultado antes de criar ou alterar componentes, páginas, hooks, chamadas HTTP ou estilos. A implementação será incremental: primeiro a base da aplicação, depois autenticação e layout, e então os módulos.

---

## 1. Direção visual e experiência

A interface seguirá uma linha **minimalista, limpa e funcional**, inspirada em ferramentas como Linear. A prioridade é facilitar o uso diário sem excesso de elementos visuais.

### Princípios

- Interface clara, com hierarquia visual fácil de entender.
- Poucas cores; cores de destaque usadas com intenção.
- Espaçamentos consistentes e componentes compactos, sem sacrificar legibilidade.
- Bordas discretas e sombras apenas quando ajudarem a separar áreas.
- Ícones simples e consistentes.
- Evitar gradientes, animações decorativas, excesso de cards e gráficos sem utilidade.
- Estados de carregamento, vazio e erro devem fazer parte do desenho de cada tela.
- Layout responsivo: desktop como experiência principal, mas utilizável em telas menores.

### Tema e paleta

- Tema padrão: **escuro fixo**. Não haverá controle para alternância entre temas.
- Fundo geral: azul-acinzentado muito escuro.
- Superfícies: tons escuros ligeiramente mais claros que o fundo, com bordas discretas.
- Texto principal: quase branco; texto secundário em cinza azulado com contraste legível.
- Cor primária: azul discreto, reservado para ações principais, links e foco.
- Estados: cores semânticas moderadas para sucesso, alerta, erro e informação.
- O tema escuro é aplicado na inicialização e não depende da preferência de aparência do sistema.

Não espalhar valores hexadecimais diretamente pelos componentes. Usar tokens semânticos definidos no CSS.

### Estrutura visual da aplicação

- **Sidebar:** navegação principal à esquerda, com opção de recolher e comportamento de drawer em telas pequenas.
- **Header:** título ou breadcrumb da página e ações contextuais; manter altura compacta.
- **Área principal:** conteúdo com largura e espaçamento consistentes.
- **Navegação:** Dashboard, Services, Tasks, Notes e Users. A exibição dos itens deverá respeitar as permissões do usuário.
- **Conteúdo:** tabelas e listas serão preferidas a grades de cards quando apresentarem dados operacionais. Cards serão usados para indicadores ou agrupamentos que realmente precisem deles.

### Comportamento e acessibilidade

- Ações destrutivas devem pedir confirmação.
- Formulários devem apresentar erros próximos aos campos.
- Botões precisam indicar estados de carregamento e evitar envios duplicados.
- Elementos interativos devem ter rótulos acessíveis, foco visível e suporte a teclado.
- Não usar `window.alert` ou `window.confirm`; usar componentes de diálogo/toast.
- Não depender somente de cor para comunicar status.

---

## 2. Stack do frontend

A aplicação já utiliza React, TypeScript e Vite. As seguintes ferramentas serão adotadas para completar a base:

| Tecnologia | Responsabilidade |
| --- | --- |
| React | Construção da interface |
| TypeScript | Tipagem estática |
| Vite | Desenvolvimento e build |
| Tailwind CSS | Estilização utilitária |
| shadcn/ui | Componentes de interface acessíveis e customizáveis |
| Lucide React | Ícones |
| React Router | Rotas e navegação |
| Axios | Comunicação HTTP com a API |
| TanStack Query | Cache, sincronização e mutations de dados remotos |

As dependências da stack descrita acima já estão declaradas em `frontend/package.json`. O Tailwind CSS 4 está integrado pelo plugin do Vite, e o shadcn/ui já foi inicializado em `components.json`. Antes de adicionar qualquer pacote, conferir o que já existe para evitar dependências duplicadas.

### Princípio de uso das bibliotecas

- Tailwind será a ferramenta principal de estilo.
- shadcn/ui será usado como base para componentes comuns, com ajustes visuais para manter a identidade minimalista.
- Não criar uma camada de abstração própria para cada componente da biblioteca.
- React Router cuidará da navegação; não implementar roteamento manual com condicionais.
- TanStack Query cuidará do estado remoto; não duplicar os mesmos dados em `useState`.
- Axios ficará centralizado em uma instância compartilhada.

---

## 3. Estrutura de diretórios

A estrutura será organizada por responsabilidade global e por módulo de negócio. A pasta `api/` centraliza a comunicação HTTP compartilhada; cada módulo mantém suas funções de endpoint, hooks TanStack Query e tipos específicos. Páginas e componentes globais ficam nas pastas compartilhadas.

```text
frontend/
└── src/
    ├── api/
    │   ├── api.error.ts
    │   ├── api.types.ts
    │   ├── auth-token.ts
    │   └── axios.ts
    ├── app/
    │   ├── providers/
    │   │   └── query-provider.tsx
    │   └── router.tsx
    ├── assets/
    ├── components/
    │   ├── layout/
    │   └── ui/
    ├── lib/
    │   └── query-client.ts
    ├── modules/
    │   ├── auth/
    │   │   ├── api/
    │   │   ├── components/
    │   │   │   └── ProtectedRoute.tsx
    │   │   ├── context/
    │   │   │   ├── AuthContext.tsx
    │   │   │   └── auth-context.ts
    │   │   ├── hooks/
    │   │   │   └── useAuth.ts
    │   │   └── types/
    │   ├── dashboard/{api,hooks,types}/
    │   ├── services/{api,hooks,types}/
    │   ├── tasks/{api,hooks,types}/
    │   ├── notes/{api,hooks,types}/
    │   └── users/{api,hooks,types}/
    ├── pages/
    │   ├── HomePage.tsx
    │   └── LoginPage.tsx
    ├── styles/
    │   └── globals.css
    ├── App.tsx
    └── main.tsx
```

A estrutura é uma referência inicial, não uma obrigação de criar todos os diretórios vazios. Criar arquivos conforme cada módulo for implementado.

### Responsabilidades

- `app/`: configuração da aplicação, providers e rotas.
- `api/`: instância Axios compartilhada, tipos genéricos de API e normalização de erros.
- `app/`: configuração das rotas e providers globais.
- `components/layout/`: estrutura visual compartilhada entre páginas.
- `components/ui/`: componentes-base instalados/adaptados do shadcn/ui.
- `lib/`: instâncias e configurações de bibliotecas compartilhadas, começando pelo QueryClient.
- `modules/auth/context/`: estado global de autenticação disponibilizado por React Context, com token, perfil atual, login e logout.
- `modules/auth/components/`: componentes de autenticação, incluindo `ProtectedRoute`, que valida a sessão e pode restringir papéis na navegação.
- `modules/auth/hooks/`: hooks do módulo de autenticação, incluindo `useAuth`, que consome o contexto e exige estar dentro de `AuthProvider`.
- `modules/<module>/api/`: funções Axios que executam requisições daquele módulo.
- `modules/<module>/hooks/`: hooks TanStack Query daquele módulo.
- `modules/<module>/types/`: tipos e DTOs específicos do módulo.
- `pages/`: páginas de nível de rota que compõem os módulos.
- `assets/`: imagens e arquivos estáticos importados pela aplicação.
- `styles/`: tokens e estilos globais.

Um componente só deve sair de um módulo e ir para `components/` quando for reutilizado por áreas diferentes. Evitar criar pastas ou abstrações sem necessidade concreta.

---

## 4. Fluxo da aplicação

### Inicialização

1. `main.tsx` importa os estilos globais e renderiza a aplicação dentro de `StrictMode`.
2. `App.tsx` compõe os providers globais e o roteador.
3. O `QueryProvider` disponibiliza o cache do TanStack Query.
4. O React Router define as rotas públicas e privadas.
5. A aplicação verifica se existe uma sessão/token válido conforme a estratégia de autenticação implementada.
6. Usuários autenticados acessam o layout principal; usuários não autenticados são direcionados ao login.

### Fluxo de autenticação

A API atual disponibiliza:

- `POST /auth/login`
- `POST /auth/logout`

O login retorna os dados de autenticação dentro do envelope `{ status, data }`. O frontend deverá tipar a resposta conforme o retorno real do backend, sem inventar propriedades.

Fluxo esperado:

1. Usuário informa email e senha.
2. A página chama a mutation de login.
3. Em caso de sucesso, os dados de autenticação são armazenados conforme a estratégia definida para o token.
4. O estado do usuário autenticado é atualizado.
5. O usuário é direcionado ao Dashboard.
6. No logout, chamar o endpoint e descartar o token/dados locais, mesmo que a API informe apenas que o cliente deve descartar o access token.

**Segurança:** não armazenar senha. A implementação atual mantém o access token em `sessionStorage`, consulta o perfil em `GET /users/me` ao restaurar a sessão e remove o token quando recebe 401. O token dura 1 hora no backend; não existe refresh token. O logout atual descarta o token no cliente, mas não revoga o JWT no servidor. Como o token fica acessível a JavaScript, continua sujeito a roubo em caso de XSS. Preferir cookie `HttpOnly` se o backend evoluir para suportá-lo.

### Fluxo de uma página com dados

```text
Page
  │
  ▼
TanStack Query Hook
  │
  ▼
API function (Axios)
  │
  ▼
Backend REST API
  │
  ▼
Response
  │
  ▼
TanStack Query Cache
  │
  ▼
Page / Components
```

A página não deverá importar Axios nem executar chamadas HTTP diretamente. Ela consome hooks do módulo.

---

## 5. Requisições HTTP com Axios

Criar uma única instância em `src/api/axios.ts`. Os módulos importam essa instância em seus arquivos de API; páginas e componentes não importam Axios diretamente.

Responsabilidades dessa instância:

- Definir a URL base por `VITE_API_URL`; o valor deve ser a origem do backend, por exemplo `http://localhost:3000`. A instância acrescenta `/api` automaticamente, sem duplicar o sufixo se ele já estiver presente.
- Definir os headers padrão para JSON.
- Adicionar o access token no header `Authorization: Bearer <token>` quando existir.
- Aplicar timeout de 10 segundos.
- Normalizar erros HTTP, de rede e timeout para a classe `ApiError`.
- Não registrar senhas, tokens ou headers de autorização em logs.

O token é mantido em `sessionStorage` por enquanto: sobrevive a refresh na mesma aba, mas é descartado quando a sessão da aba termina. Isso ainda permite acesso via JavaScript e, portanto, não protege contra XSS. É uma decisão provisória para o fluxo atual de Bearer Token; cookie `HttpOnly` exigiria suporte correspondente no backend. Não criar uma instância Axios para cada módulo.

### Tipos e erros compartilhados

`api.types.ts` define os envelopes de sucesso, respostas paginadas e o formato de erro real do backend (`status`, `message`, `code`). A paginação atual contém `page`, `limit`, `total` e `totalPages`.

`api.error.ts` converte falhas Axios em `ApiError`, mantendo o status HTTP e o código de erro do backend. Falhas de rede, timeout e erros sem resposta também recebem códigos próprios. Os componentes devem tratar `unknown` e usar `isApiError`/ `instanceof ApiError`, sem acessar propriedades de Axios diretamente.

### Separação entre API e hooks

As funções de API devem ser pequenas e responsáveis somente pela requisição e pelo retorno tipado.

Exemplo ilustrativo:

```ts
// modules/services/api/services.api.ts
import { api } from "../../../api/axios";
import type { Service } from "../types/service.types";

export async function getServices(): Promise<Service[]> {
  const response = await api.get<{ data: Service[] }>("/services");
  return response.data.data;
}
```

O formato acima é um exemplo. Antes de implementar cada função, conferir o endpoint, os parâmetros e o envelope de resposta real do backend. Não presumir que todas as rotas retornam exatamente o mesmo formato.

### Variáveis de ambiente

No Vite, variáveis acessíveis ao navegador devem possuir prefixo `VITE_`.

Exemplo de variável local:

```env
VITE_API_URL=http://localhost:3000
```

Nunca colocar segredos, senhas, chaves privadas ou credenciais de banco em variáveis `VITE_*`, pois elas são incluídas no bundle do frontend.

---

## 6. TanStack Query: hooks, queries e mutations

TanStack Query será responsável pelo estado dos dados vindos do servidor.

### Configuração inicial

O `QueryClient` compartilhado fica em `lib/query-client.ts` e é disponibilizado pelo `QueryProvider` em `app/providers`. A configuração inicial usa `staleTime` de 30 segundos e `gcTime` de 5 minutos. Queries não repetem erros 4xx; falhas de rede e erros 5xx podem ser repetidos uma vez. Mutations não são repetidas automaticamente para evitar duplicar operações de escrita.

### Queries

Usar `useQuery` para operações de leitura:

- listar serviços;
- consultar detalhes de um serviço;
- listar tarefas;
- consultar notas;
- carregar dashboard;
- listar usuários.

Cada query deverá possuir uma query key estável e específica.

Exemplo:

```ts
export const serviceKeys = {
  all: ["services"] as const,
  lists: () => [...serviceKeys.all, "list"] as const,
  detail: (id: string) => [...serviceKeys.all, "detail", id] as const,
};
```

### Mutations

Usar `useMutation` para operações que alteram dados:

- criar;
- atualizar;
- excluir;
- login/logout;
- alterar status ou atribuição.

Após uma mutation bem-sucedida, invalidar as queries relacionadas usando `queryClient.invalidateQueries`. Exemplo: criar ou atualizar uma tarefa deve atualizar a lista de tarefas e, quando aplicável, os dados do Dashboard e do serviço relacionado.

Não atualizar o cache manualmente quando uma invalidação simples resolver o caso. Usar atualização otimista apenas se houver benefício claro de experiência e se o rollback estiver bem definido.

### Organização dos hooks

Os hooks ficam dentro do módulo responsável:

```text
modules/services/hooks/
├── use-services.ts
├── use-service.ts
├── use-create-service.ts
└── use-update-service.ts
```

Os nomes podem ser agrupados em menos arquivos quando isso deixar o módulo mais simples. Não criar um arquivo para cada hook por regra rígida.

### Regras importantes

- Não usar `useEffect` + Axios para substituir uma query.
- Não copiar dados remotos para `useState` sem necessidade.
- Configurar estados de loading, error e empty nas páginas.
- Definir `staleTime` e `gcTime` conforme o tipo de dado, sem adicionar configurações globais complexas prematuramente.
- Evitar refetch agressivo e chamadas duplicadas.
- Query keys devem ser centralizadas por módulo para facilitar invalidação.

---

## 7. Types e contratos da API

Os tipos compartilhados de envelope/erro e contratos genéricos ficam em `src/api/api.types.ts`; tipos específicos de cada domínio ficam em `modules/<module>/types/`. Todos devem representar os contratos reais da API, não os modelos internos do Prisma.

Exemplo:

```ts
// modules/tasks/types/task.types.ts
export type TaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "BLOCKED"
  | "COMPLETED"
  | "CANCELLED";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  serviceId: string;
  creatorId: string;
  assignedToId: string | null;
  deliveryDate: string | null;
}
```

Regras:

- Preferir `type` para unions e composições; `interface` para objetos quando melhorar a leitura.
- Criar tipos de request e response quando forem diferentes da entidade exibida.
- Datas recebidas em JSON devem ser tratadas como strings ISO no frontend.
- Campos opcionais e anuláveis devem refletir o contrato real (`?` não é a mesma coisa que `| null`).
- Evitar `any`; usar `unknown` quando o formato ainda não for conhecido e tratar o valor antes de utilizá-lo.
- Não duplicar tipos compartilhados em vários módulos.
- Não tentar importar tipos do backend diretamente: frontend e backend são aplicações separadas. Manter contratos alinhados e atualizá-los conscientemente.

---

## 8. Componentes de interface

shadcn/ui será a base para componentes genéricos. Os componentes adicionados ficam em `components/ui/`.

Componentes que provavelmente serão úteis:

| Componente | Uso |
| --- | --- |
| Button | Ações principais e secundárias |
| Input / Textarea | Formulários |
| Label | Identificação de campos |
| Card | Indicadores e agrupamentos pontuais |
| Dialog | Formulários em modal e confirmações |
| Dropdown Menu | Ações contextuais |
| Select | Filtros e seleção |
| Table | Listagens tabulares |
| Tabs | Alternância entre visões relacionadas |
| Tooltip | Explicação curta de ícones/ações |
| Skeleton | Carregamento |
| Sonner | Toasts de feedback |
| Sidebar | Navegação principal |

Não é necessário instalar todos de uma vez. Adicionar somente os componentes exigidos pela etapa atual.

### Dialogs e modais reutilizáveis

Usar Dialog do shadcn/ui como base para interações de criação, edição e confirmação. O padrão deve ser compartilhado entre módulos quando houver comportamento realmente comum, sem transformar cada formulário em um componente genérico excessivamente configurável.

- **Criar/editar:** modal com título e descrição contextual, campos do formulário, validação próxima aos campos, ações Cancelar/Salvar e estado de envio. O mesmo componente de formulário pode receber valores iniciais para edição quando os campos e regras forem equivalentes.
- **Excluir:** modal de confirmação separado do formulário. Deve identificar claramente o registro afetado e explicar a consequência da exclusão; por exemplo, “Esta ação excluirá [nome] e removerá seu acesso ao sistema. Não poderá ser desfeita. Deseja continuar?”. A ação destrutiva deve ser explícita e desabilitada durante a mutation.
- **Fechamento:** permitir cancelar/fechar sem salvar; ao concluir com sucesso, fechar o modal, atualizar/invalidate queries relacionadas e exibir feedback breve.
- **Acessibilidade:** título/descrição associados ao Dialog, foco gerenciado, navegação por teclado e foco visível.
- **Reutilização:** criar uma base compartilhada em components/ somente para estrutura e comportamento visual comum. Campos e regras específicas permanecem no módulo.

Não usar window.alert ou window.confirm. Não usar o modal de confirmação para mascarar uma operação sem autorização; permissões devem ser verificadas separadamente.
### Componentes de negócio

Componentes específicos, como `TaskStatusBadge`, `ServiceTable` ou `NoteEditor`, ficam dentro do módulo correspondente.

Evitar componentes gigantes que concentrem página, formulário, chamadas HTTP e regras de negócio. Separar quando existir uma responsabilidade clara, sem fragmentar excessivamente a interface.

---

## 9. Styles e Tailwind CSS

Tailwind será usado diretamente nos componentes para layout, espaçamento, tipografia, responsividade e estados.

### Regras de estilo

- Manter tokens globais em `styles/globals.css`.
- Utilizar classes utilitárias para a maior parte dos estilos.
- Evitar CSS separado para componentes simples.
- CSS próprio será permitido quando houver necessidade real, como animações específicas ou estilos complexos que fiquem difíceis de expressar com utilitários.
- Evitar valores arbitrários repetidos; transformar padrões recorrentes em tokens ou componentes.
- Não misturar abordagens diferentes de estilização no mesmo componente sem necessidade.
- Usar variantes consistentes para tamanhos, estados e intenções dos botões.

### Tokens

Definir tokens semânticos para:

- background e foreground;
- card/surface;
- muted;
- border e input;
- primary e primary-foreground;
- destructive;
- ring/focus;
- cores de status.

Os componentes devem consumir tokens, não depender de uma cor específica aplicada diretamente em cada tela.

A base atual já define tokens semânticos para o tema escuro padrão e paleta primária azul discreta, estados semânticos success/warning/info, cores de gráficos, Inter Variable e variáveis de espaçamento `page`, `section` e `control`. O Tailwind expõe essas variáveis como utilitários; por exemplo, `p-page`, `gap-section` e `h-control`.

### Responsividade

- Sidebar fixa/recolhível no desktop.
- Sidebar em drawer no mobile.
- Tabelas devem possuir estratégia para telas estreitas: scroll horizontal controlado ou apresentação alternativa em lista.
- Formulários devem ocupar a largura disponível sem ficarem excessivamente largos.
- Evitar larguras e alturas fixas que quebrem em telas menores.

---

## 10. Icons

Utilizar **Lucide React** como biblioteca única de ícones. O pacote já está instalado e o shadcn está configurado com `iconLibrary: "lucide"` em `components.json`.

Regras:

- Importar somente os ícones utilizados diretamente de `lucide-react`; não criar um registry/barrel de ícones sem uma necessidade concreta.
- Manter tamanhos consistentes, normalmente 16px ou 18px em ações e navegação.
- Ícones de ação precisam de `aria-label` ou tooltip quando não houver texto visível.
- Não misturar emojis, Font Awesome e outras bibliotecas de ícones na interface.
- Evitar ícones decorativos em excesso; usar ícone quando ajudar a identificar uma ação ou seção.

---

## 11. Rotas e permissões

As rotas serão centralizadas em `app/router.tsx`.

Rotas previstas:

| Rota | Página |
| --- | --- |
| `/login` | Login |
| `/` | Redirecionamento para Dashboard |
| `/dashboard` | Dashboard |
| `/profile` | Meu perfil |
| `/services` | Lista de serviços |
| `/services/:id` | Detalhes do serviço |
| `/tasks` | Lista de tarefas |
| `/notes` | Lista de notas |
| `/users` | Usuários |

Acesso às páginas e itens da navegação deverá considerar o usuário autenticado e seu papel. Isso melhora a experiência, mas **não substitui a autorização do backend**. O backend continua sendo a fonte de verdade e deve validar cada operação.

Se uma rota não for permitida, apresentar uma página/estado de acesso negado ou redirecionar conforme a regra definida. Não esconder apenas o botão e considerar a operação protegida.

---

### Permissões por papel na interface

A navegação e as ações devem comunicar claramente o que cada usuário pode fazer, sem tratar o frontend como camada de segurança.

- Manter os itens de navegação visíveis quando a experiência exigir que o usuário saiba que a área existe. Um item restrito pode continuar clicável; ao abrir a rota, exibir um estado/página de **Acesso não permitido**, com uma ação para voltar ao Dashboard.
- Reutilizar um componente de autorização visual (por exemplo, RoleGate) para controlar a exibição de ações e blocos específicos por papel. Ele recebe os papéis permitidos e, opcionalmente, um conteúdo alternativo. Não duplicar condicionais de role em cada botão.
- Para rotas, utilizar/estender a proteção já existente em ProtectedRoute, com uma tela de acesso negado em vez de deixar uma página parcialmente funcional.
- Para ações, ocultar ou desabilitar o controle conforme a decisão de UX registrada para o módulo; quando desabilitado, explicar o motivo com texto acessível. A interface não deve oferecer um botão que aparenta funcionar e falha somente depois.
- O backend continua sendo a fonte de verdade. Mesmo que um botão ou rota esteja oculto/protegido no frontend, todas as operações devem continuar validando a autorização no serviço/backend.

### Perfil próprio e administração de usuários

O módulo de usuários possui dois contextos distintos:

1. **Meu perfil:** acessível a qualquer usuário autenticado a partir da área de conta no rodapé da sidebar. O usuário pode consultar nome, email e papel. Pode alterar nome, email e senha. O papel é somente leitura e não pode ser alterado pelo próprio usuário, inclusive quando ele é ADMIN.
2. **Usuários:** item de navegação visível para todos. Usuários sem papel ADMIN podem abrir o item, mas recebem o estado de Acesso não permitido. Somente ADMIN pode listar/pesquisar, consultar detalhes, criar, editar outros usuários, alterar papéis e excluir contas.

Regras que a interface deve respeitar, conforme o backend atual:

- A listagem aceita filtros por nome, email e role, com paginação.
- Criação exige nome, email, senha e role.
- Edição de outro usuário permite nome, email, senha e role; somente ADMIN pode alterar role.
- O usuário não pode alterar seu próprio role nem excluir a própria conta.
- O perfil próprio permite alterar somente nome, email e senha.
- Senha deve ser opcional na edição e nunca exibida/preenchida com valor atual.
- Papéis válidos: ADMIN, DEVELOPER, DESIGNER, MARKETING, QA, FINANCE e SALES.

A página Users deve usar os dados retornados pelo backend (nome, email, role, createdAt, updatedAt) e a paginação real. Não inventar status de conta, último acesso, avatar ou permissões granulares que não existem no contrato.
## 12. Estados de interface e feedback

Toda tela que carrega dados deverá considerar:

- **Loading:** skeleton ou indicador discreto, preservando a estrutura para evitar saltos visuais.
- **Error:** mensagem clara e ação de tentar novamente quando fizer sentido.
- **Empty:** explicar que ainda não existem registros e, se permitido, oferecer a ação de criação.
- **Success:** atualizar os dados e apresentar feedback breve quando a ação exigir confirmação visual.

Para mutations, desabilitar o botão enquanto a operação estiver em andamento e evitar duplo envio. Erros retornados pela API devem ser convertidos em mensagens compreensíveis, sem expor stack traces ou detalhes internos.

---

## 13. Ordem de implementação

O frontend será desenvolvido em etapas pequenas e verificáveis:

1. **Base e dependências:** Tailwind, TanStack Query, Axios, React Router, shadcn/ui e Lucide React; configuração global e limpeza do template Vite.
2. **Fundação visual:** tokens, tipografia, layout, sidebar, header e componentes-base necessários.
3. **Autenticação:** login, estado de sessão, proteção de rotas e logout. (Concluída a primeira versão.)
4. **Dashboard:** integrar os endpoints existentes e apresentar serviços/tarefas por status.
5. **Services:** listagem, criação/edição conforme endpoints existentes e página de detalhes.
6. **Tasks:** listagem, filtros, detalhes e mutations de status/atribuição.
7. **Notes:** listagem, criação, edição e exclusão.
8. **Users:** perfil próprio, listagem administrativa, filtros/paginação, criação/edição por modal, alteração de role e exclusão com confirmação; acesso negado para papéis não ADMIN.
9. **Revisão:** responsividade, acessibilidade, estados de erro/vazio/loading, lint e build.

Cada etapa deverá ser revisada antes de iniciar a próxima. Não implementar telas com dados fictícios como se fossem integrações concluídas.

---

## 14. Estado atual da fundação

A fundação técnica foi preparada em uma branch de trabalho. Já estão implementados:

- Instância Axios compartilhada, tipos de envelopes/paginação e normalização de erros.
- Access token em `sessionStorage` e envio automático do Bearer Token.
- API de autenticação para login, perfil atual (`GET /users/me`) e logout, conferida com os endpoints e envelopes reais do backend.
- `AuthProvider`, `useAuth` e `ProtectedRoute` com suporte a restrição por papel.
- Tela de login com validação HTML básica, estado de envio, exibição dos erros normalizados da API e controle acessível para mostrar/ocultar a senha.
- Tela inicial autenticada em `/dashboard`, consumindo `GET /dashboard` para exibir indicadores e registros recentes de serviços, tarefas e anotações conforme as permissões aplicadas no backend.
- Logout na tela inicial; o token local é descartado mesmo quando a API não responde, conforme a implementação do backend.
- `QueryClient` e `QueryProvider`, integrados ao `App.tsx`.
- React Router conectado com rota pública de login, rotas privadas de dashboard e Meu perfil, proteção de sessão e redirecionamento de rotas desconhecidas.
- Primeira versão da página Meu perfil em `/profile`, com dados do usuário autenticado, edição por Dialog compartilhado e atualização da sessão por TanStack Query.
- Tailwind CSS 4, tokens globais, Inter Variable e shadcn/ui inicializado.
- Lucide React configurado como biblioteca de ícones. Importar os ícones necessários diretamente de `lucide-react`; não foi criada uma camada de ícones própria porque ela não agregaria valor nesta fase.

Ainda não foram implementados o layout autenticado completo (sidebar/header de navegação) nem as telas completas de gerenciamento dos módulos. A Home apresenta uma visão geral resumida, sem substituir as listagens, filtros e operações próprias de Services, Tasks e Notes.

---

## 15. Definition of Done do frontend

Uma etapa será considerada concluída quando:

- [ ] A implementação respeitar a estrutura e os padrões deste guia.
- [ ] Os contratos e endpoints utilizados forem conferidos no backend.
- [ ] Não houver chamadas HTTP diretamente nas páginas/componentes.
- [ ] Queries e mutations estiverem organizadas em hooks.
- [ ] Tipos refletirem os contratos reais.
- [ ] Loading, error e empty states estiverem tratados.
- [ ] Layout estiver utilizável em desktop e mobile.
- [ ] Elementos interativos tiverem foco visível e rótulos acessíveis.
- [ ] Não houver erros de TypeScript.
- [ ] Lint e build forem executados e aprovados.
- [ ] A documentação for atualizada quando alguma decisão estrutural mudar.


## 16. Processo de design e pasta `/design`

A partir desta etapa, o projeto terá uma área própria para decisões visuais e de experiência do usuário. A pasta `/design` será a referência para layout, identidade visual, padrões de interação e modelos aprovados das telas. O objetivo é separar a exploração de design da implementação do frontend, evitando que decisões visuais importantes sejam tomadas improvisadamente durante a escrita dos componentes.

### Direção visual aprovada

A direção escolhida para o `services_api` é **Dark Technical**, com **densidade de informação equilibrada** e abordagem minimalista.

- **Dark Technical:** aparência de ferramenta profissional de trabalho, com referências visuais a produtos técnicos e ferramentas de produtividade, sem copiar interfaces existentes.
- **Densidade equilibrada:** mostrar informação suficiente para executar tarefas com eficiência, mantendo respiro visual e leitura confortável. Evitar tanto telas vazias quanto excesso de informação compactada.
- **Minimalismo funcional:** cada elemento deve ter uma função clara. Evitar decoração gratuita, gradientes chamativos, sombras pesadas, excesso de cards e gráficos sem utilidade.
- **Identidade consistente:** cores, tipografia, espaçamentos, bordas, ícones e estados devem seguir decisões compartilhadas entre as telas.
- **Tema escuro fixo:** manter o tema escuro como padrão único, sem implementar alternância light/dark.

A direção visual não deve ser interpretada como obrigação de usar preto absoluto, azul em todos os elementos ou reproduzir literalmente Linear, GitHub ou qualquer outra ferramenta. Referências servem para orientar qualidade e linguagem visual; o resultado deve ter identidade própria.

### Ferramentas e responsabilidades

O processo de design utilizará duas ferramentas integradas ao fluxo de trabalho:

- **Product Design:** estruturar o problema, levantar requisitos e estados da interface, mapear fluxos, avaliar hierarquia e usabilidade e revisar propostas antes da implementação.
- **MagicPath:** explorar e produzir propostas visuais de telas e componentes, iterar sobre layout e estilo e preparar modelos para avaliação.

As ferramentas apoiam o processo, mas não substituem a validação das regras reais do produto. Toda proposta deve respeitar os contratos do backend, permissões, dados disponíveis e tarefas que o usuário realmente precisa executar.

### Fluxo obrigatório antes de implementar uma tela

1. **Entender a tela:** definir objetivo, público, ações principais, dados disponíveis, permissões e estados necessários.
2. **Definir experiência:** mapear hierarquia, navegação, comportamento responsivo e estados de loading, vazio, erro, sucesso e acesso negado quando aplicável.
3. **Explorar visualmente:** criar e iterar propostas no MagicPath com apoio da análise de UX do Product Design.
4. **Revisar e aprovar:** avaliar clareza, consistência com a direção Dark Technical, densidade equilibrada, acessibilidade e aderência às regras do backend.
5. **Registrar em `/design`:** guardar a proposta aprovada, referências úteis, decisões e observações de implementação. Identificar claramente rascunhos e versões aprovadas.
6. **Implementar:** somente depois da aprovação visual, transformar o modelo em componentes React, TypeScript e Tailwind, reutilizando a stack e os componentes existentes.
7. **Comparar e validar:** conferir a implementação contra o modelo aprovado, corrigir diferenças relevantes e executar lint/build.

Não é necessário criar uma especificação extensa para cada ajuste pequeno. O nível de documentação deve ser proporcional à complexidade da tela, mas decisões visuais que afetem outras áreas devem ser registradas.

### Organização da pasta `/design`

Estrutura inicial:

```text
design/
├── README.md
├── design-system/
│   └── README.md
├── references/
│   └── README.md
└── screens/
    ├── login/
    │   └── README.md
    └── dashboard/
        └── README.md
```

Responsabilidades:

- `design/README.md`: processo, direção visual, ferramentas e organização geral.
- `design/design-system/`: decisões compartilhadas de cores, tipografia, espaçamento, bordas, componentes e estados. Registrar tokens aprovados sem duplicar desnecessariamente os tokens implementados em `globals.css`.
- `design/references/`: referências visuais e observações sobre o que deve ou não ser aproveitado.
- `design/screens/<screen>/`: objetivo, conteúdo, hierarquia, interações, estados e artefatos da tela correspondente.

Quando fizer sentido, cada tela poderá conter imagens exportadas (`wireframe.png`, `mockup.png`), link para protótipo e notas de revisão. Arquivos-fonte pesados ou editáveis devem permanecer preferencialmente na ferramenta de design; o repositório deve guardar os artefatos necessários para consulta e implementação, além dos links correspondentes.

### Critérios de revisão visual

Antes de aprovar um design, verificar:

- A ação principal da tela está evidente?
- A hierarquia visual permite entender a tela rapidamente?
- A quantidade de informação está equilibrada para uso frequente?
- Há consistência com a direção Dark Technical e com as demais telas?
- Os estados de loading, erro, vazio e permissões foram considerados?
- A proposta funciona em desktop e em larguras menores?
- Contraste, foco, teclado e rótulos acessíveis foram considerados?
- O design representa dados e operações que realmente existem no backend?
- O layout evita padrões genéricos de template e elementos decorativos sem propósito?

O guia continua sendo a referência técnica da implementação. A pasta `/design` passa a ser a referência visual e de experiência; em caso de divergência, registrar a decisão e atualizar os dois lados antes de seguir.

---

## 17. Decisões que exigem atenção durante a implementação

- Conferir os endpoints e os formatos de resposta reais antes de escrever as funções Axios.
- Confirmar a forma de armazenamento do access token e a estratégia de expiração; a API atual não deve ser tratada como se já oferecesse refresh token ou cookie de sessão.
- Confirmar a origem/URL da API em cada ambiente.
- Manter a autorização no backend, usando as permissões do frontend apenas para adaptar a navegação e a experiência.
- Adicionar bibliotecas e componentes somente quando forem necessários.
- Priorizar a solução mais simples que mantenha o código legível e fácil de explicar.

Este guia define a direção inicial. Mudanças serão feitas de forma consciente, documentadas e alinhadas com a evolução real do backend.


## 18. Administração de usuários — implementação frontend

A página de administração está disponível em `/users`, com acesso visual restrito ao papel `ADMIN`.

### Permissões e navegação

- O item “Usuários” permanece visível na sidebar para todos os usuários autenticados.
- A rota usa `ProtectedRoute` com `allowedRoles={["ADMIN"]}`. Usuários autenticados sem esse papel recebem a tela `AccessDeniedPage`, com retorno ao Dashboard; não são redirecionados silenciosamente.
- `RoleGate` é o componente reutilizável para condicionar ações e elementos da interface a um ou mais papéis.
- Essas verificações são somente de experiência do usuário. A API continua sendo a autoridade para permitir ou negar operações.

### Dados e operações

- A página usa `useUsers`, `useDeleteUser` e os hooks de criação/edição já existentes no módulo.
- A listagem usa `GET /api/users/find-users-by-filters` com paginação real (`page`, `limit`, `total`, `totalPages`).
- O campo de pesquisa única direciona o texto para `email` quando contém `@`; nos demais casos, usa `name`. Isso respeita o contrato atual, que não oferece um parâmetro `search` nem uma busca OR entre nome e email.
- O filtro de papel é aplicado separadamente e reinicia a paginação.
- Criação envia nome, email, senha e papel. Edição envia somente os campos alterados; senha vazia é omitida.
- A senha é validada no frontend com mínimo de 8 caracteres e máximo de 72 bytes UTF-8, conforme o backend.
- Na edição da própria conta por um administrador, o papel é somente leitura e nunca é enviado. A exclusão da própria conta não é apresentada como ação.
- A exclusão usa o componente compartilhado `ConfirmDialog`, identifica o usuário e mantém o diálogo aberto durante a operação ou em caso de erro.

### Componentes e arquivos

- `pages/UsersPage.tsx`: página, filtros, tabela, paginação e ações.
- `pages/AccessDeniedPage.tsx`: estado de acesso restrito.
- `components/shared/RoleGate.tsx`: gate reutilizável por papel.
- `modules/users/components/UserFormDialog.tsx`: formulário de criação e edição.
- `modules/users/hooks/use-users.ts`: queries, mutations e invalidação de cache.

A página mantém o padrão Dark Technical, com tabela responsiva por rolagem horizontal controlada, estados de carregamento/erro/vazio, feedback de sucesso e confirmação de exclusão. A validação final de lint, build e comportamento visual deve ocorrer no ambiente local.


## 19. Services, Tasks e Notes — contratos e experiência

As telas e os fluxos dos três módulos foram especificados em `/design/screens`:

- `services`: listagem paginada, detalhe, CRUD administrativo e gerenciamento de visibilidade pelo proprietário.
- `tasks`: listagem paginada, filtros, detalhe e edição conforme criador/responsável; criação somente pelo proprietário do serviço.
- `notes`: lista paginada, editor simples e referências a usuários, serviços ou tarefas; edição e exclusão somente pelo autor.

Antes de implementar ou alterar esses módulos, consultar os respectivos READMEs de design e conferir os schemas/controllers/services do backend. Os tipos do frontend devem refletir os DTOs efetivamente retornados, não os modelos Prisma.

### Regras de integração

- Serviços: filtros `title`, `status`, `ownerId`, `page`, `limit`; status `PENDING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`.
- Tarefas: filtros `title`, `status`, `serviceId`, `assignedToId`, `page`, `limit`; status `PENDING`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`, `CANCELLED`.
- Anotações: filtros `title`, `entityId`, `entityTable`, `userId`, `page`, `limit`; entidades `users`, `services`, `tasks`.
- Os três módulos usam o envelope de sucesso existente e a paginação real da API.
- Mutations devem invalidar suas próprias queries e o Dashboard quando a operação afetar os dados agregados.
- A interface nunca substitui a autorização do backend; gates visuais são apenas UX.

### Limites do contrato atual

Não oferecer filtros, operações ou metadados sem suporte no backend. Em particular: não existe edição de visibilidade da tarefa; a referência de uma anotação não pode ser alterada depois da criação; busca de Notes é por título, não pelo conteúdo; e a visibilidade de Services e Tasks depende das regras de papel documentadas nos designs.

### Ordem da etapa

1. Registrar os fluxos e decisões visuais em `/design/screens/services`, `tasks` e `notes`.
2. Criar types, funções Axios e hooks TanStack Query por módulo.
3. Implementar listagens, detalhes e formulários conforme os designs aprovados.
4. Integrar navegação e revisar estados, permissões, responsividade, lint e build.


## 20. Estado da camada de dados — Services, Tasks e Notes

A primeira camada de integração dos três módulos foi criada seguindo a estrutura definida neste guia:

- `modules/services/types/service.types.ts`, `api/services.api.ts` e `hooks/use-services.ts`.
- `modules/tasks/types/task.types.ts`, `api/tasks.api.ts` e `hooks/use-tasks.ts`.
- `modules/notes/types/note.types.ts`, `api/notes.api.ts` e `hooks/use-notes.ts`.

As funções de API usam a instância Axios compartilhada e os envelopes reais de sucesso/paginação. Os hooks centralizam query keys, queries de listagem/detalhe, mutations e invalidação do Dashboard.

A referência resumida de usuário usada nos relacionamentos foi adicionada em `modules/users/types/user.types.ts` como `UserSummary`, evitando repetir a mesma estrutura em cada domínio.

**Importante:** esta etapa implementa a camada de dados, não as páginas finais. Os fluxos visuais estão especificados em `/design/screens/services`, `tasks` e `notes`. A construção das páginas e formulários deve seguir esses documentos e continuar respeitando as permissões do backend.


## 21. Implementação dos módulos Services, Tasks e Notes

- As páginas dos módulos usam WorkspaceLayout para manter navegação, header, sidebar responsiva e sessão consistentes.
- Formulários usam o Dialog já existente em components/ui/dialog; confirmações destrutivas reutilizam ConfirmDialog. Não criar modais paralelos sem necessidade.
- Listagens operacionais usam tabelas/linhas e paginação retornada pela API. A seleção de uma linha abre a rota de detalhes correspondente; busca e filtros são aplicados explicitamente.
- Controles são exibidos conforme as regras do domínio, mas a API continua sendo a fonte de verdade para autorização.
- A listagem de usuários é ADMIN-only no backend. Não executar consultas de usuários para perfis comuns; use useUsers(filters, enabled) com enabled=false nesses casos. Se um fluxo não tiver um endpoint autorizado para selecionar usuários, não inventar opções locais.



## 15. Navegação contextual entre Services, Tasks e Notes

As páginas de detalhe devem permitir navegar pelos registros relacionados sem transformar essa navegação em uma forma alternativa de conceder acesso.

### Relações e conteúdo esperado

- **Service detail:** apresentar as tasks pertencentes ao serviço e as notes cuja referência aponta para esse serviço. Para o proprietário do serviço — inclusive quando ele for ADMIN e tiver criado o registro — essa área oferece uma visão agregada do trabalho associado.
- **Task detail:** apresentar o serviço ao qual a task pertence e as notes cuja referência aponta para a task. O serviço deve abrir sua página de detalhe somente quando o usuário tiver acesso a ele.
- **Note detail/leitura:** apresentar a entidade referenciada (usuário, serviço ou task) como contexto navegável quando existir rota de destino e o usuário tiver autorização. Para referências a service ou task, mostrar também o contexto pai/filho que já esteja disponível e autorizado; não criar relações novas no frontend.
- **Dashboard:** cards ou linhas que representam um registro específico podem abrir seu detalhe. Indicadores agregados, contadores e gráficos não devem parecer clicáveis quando não tiverem um destino individual coerente.

### Autorização e filtragem

- A API continua sendo a fonte de verdade. A existência de um relacionamento não concede acesso ao registro relacionado.
- Cada lista agregada deve usar endpoints/queries que já apliquem as regras de visibilidade do respectivo módulo. Se o contrato atual não permitir filtrar com segurança, não buscar dados amplos para filtrar no navegador: documentar a lacuna e avaliar um endpoint específico no backend.
- Usuários comuns só podem ver tasks quando as regras de visibilidade da task e do serviço forem satisfeitas, além das exceções existentes para criador/responsável.
- ADMIN tem a visibilidade ampla prevista nas regras atuais, mas isso não concede automaticamente permissão para editar ou excluir registros.
- Notes continuam privadas por autor para usuários comuns; ADMIN pode consultar todas, mas somente o autor pode editar ou excluir uma note.
- Ser proprietário/criador de um service concede somente os poderes já definidos para o service. Não amplia automaticamente as permissões de edição das tasks ou notes associadas.
- Em caso de 403/404, exibir estado neutro de indisponibilidade/acesso negado, sem revelar dados ou confirmar a existência de registros não visíveis.
- Não renderizar links para registros que a API não retornou ou que não tenham destino implementado. A API deve validar novamente toda operação.

### Apresentação

- Usar seções compactas de “Tasks relacionadas”, “Notes relacionadas” e “Service relacionado”, com contagem quando ela vier de uma resposta confiável.
- Cada item deve mostrar informação suficiente para identificar o registro e abrir seu detalhe; manter listas operacionais, sem grades decorativas.
- Estados loading, vazio e erro são independentes por seção. Uma falha ao carregar notes não deve esconder o detalhe principal ou a lista de tasks.
- Links e linhas clicáveis devem ter foco visível, suporte a teclado e áreas de interação claras. Menus e botões internos não devem disparar a navegação do item pai.
- Navegação de retorno deve preservar um breadcrumb/contexto claro, sem depender do histórico do navegador para ser compreensível.



## 16. Animações e microinterações

A implementação inicial deve usar CSS nativo e as classes/transições do Tailwind já instalado. Não adicionar Framer Motion, Motion ou outra biblioteca antes de existir uma necessidade concreta que CSS não cubra de forma simples.

### Onde usar

- Hover, focus-visible e active de botões, links, linhas e itens realmente interativos.
- Abertura/fechamento de Dialogs e menus, com transições discretas.
- Expansão/recolhimento de seções e conteúdo de Notes.
- Feedback visual breve em estados de loading, sucesso e seleção, sem atrasar a resposta da ação.

### Regras de movimento

- Priorizar transições curtas e previsíveis, principalmente em `opacity` e `transform`.
- Evitar animar propriedades que provoquem reflow contínuo, como dimensões e posicionamento, quando houver alternativa.
- Não usar bounce, parallax, animação constante, entrada animada em cada linha ou efeitos puramente decorativos.
- Não bloquear cliques, navegação, feedback, submissões ou exibição de conteúdo até a animação terminar.
- Respeitar `prefers-reduced-motion`; movimento não essencial deve ser removido ou reduzido para usuários que configurarem essa preferência.
- Manter foco visível, ordem de tabulação e acessibilidade durante abertura/fechamento de elementos.
- Evitar dependência de JavaScript para transições simples de estado visual.

### Quando considerar uma biblioteca

Reavaliar somente se surgir uma necessidade real de transições coordenadas entre páginas/layouts, animações complexas com estados encadeados ou gestos que seriam difíceis de manter em CSS. Antes de instalar, comparar o benefício com o custo de bundle, manutenção e aprendizado. A biblioteca não deve ser adotada apenas para animar hover, modal ou expansão simples.


## 17. Matriz consolidada de acesso e agregações (regra de referência)

Esta seção separa **consultar** de **alterar**. Role ADMIN concede consulta global de Services, Tasks e Notes; não deve ser interpretada como permissão global de edição/exclusão.

### Consulta
- ADMIN consulta todos os Services, Tasks e Notes.
- Usuário comum consulta Services quando é owner ou sua role está na visibilidade do Service.
- Usuário comum consulta Tasks quando é criador, responsável ou quando sua role está simultaneamente na visibilidade da Task e do Service relacionado.
- Usuário comum consulta somente Notes próprias. ADMIN consulta Notes de qualquer autor.
- As regras são aplicadas pelo backend. A navegação agregada deve usar filtros existentes e deixar a API filtrar os resultados, nunca carregar dados amplos para filtrar no navegador.

### Alteração e criação
- Service: somente o owner pode editar, excluir e gerenciar visibilidade. A criação continua restrita a ADMIN. A API valida ownerId em updateService, deleteService e nas operações de visibilidade; ADMIN não proprietário mantém consulta global, sem permissão de escrita.
- Task: somente owner do Service pode criar (o backend define creatorId como service.ownerId). Criador e responsável podem editar campos gerais; somente criador pode alterar responsável, data de entrega ou excluir. A visibilidade da Task não pode ser editada depois da criação.
- Note: qualquer usuário autenticado pode criar uma Note referenciando uma entidade existente. Somente o autor pode editar/excluir, inclusive quando o leitor é ADMIN. ADMIN consulta Notes de qualquer autor; demais usuários consultam somente as próprias.

### Agregações e navegação
- Service detail: buscar Tasks por serviceId e Notes por entityTable=services + entityId=serviceId. ADMIN vê todas as Tasks e Notes correspondentes; usuário comum recebe somente Tasks autorizadas pelo filtro do backend e as próprias Notes correspondentes.
- Task detail: linkar o Service pai e buscar Notes por entityTable=tasks + entityId=taskId. A Task visível não concede acesso ao Service ou às Notes; cada consulta continua sujeita à regra própria. Quando o usuário não puder consultar o Service, não exibir seu título nem oferecer link; usar um estado neutro. A mesma cautela vale para a listagem de Tasks. No Dashboard, usar rótulo genérico para o Service relacionado porque o DTO agregado não traz dados suficientes para validar sua visibilidade.
- Note: navegar para a entidade de referência quando houver rota e o usuário puder consultá-la. Não expandir automaticamente todas as relações dentro da Note.
- Dashboard: links somente em itens que representem um registro individual e cujo destino seja uma rota de detalhe existente.
- Falha/403/404 em uma seção relacionada não deve ocultar as demais nem revelar se um registro inacessível existe.

### Auditoria obrigatória antes do release
1. Regra owner-only de updateService/deleteService aplicada no backend e coberta por testes; confirmar a execução desses testes no ambiente local antes do release.
2. Verificar se createNote deve validar que o autor tem acesso à entidade referenciada. Hoje o backend valida existência, mas não verifica a visibilidade do Service/Task/User de referência. A Note criada continua privada ao autor para usuários comuns.
3. Testar combinações de ADMIN não proprietário, owner, criador, responsável, role autorizada e usuário sem acesso em consultas e mutations.
4. Não considerar ocultar botões no frontend como controle de segurança. A API deve rejeitar operações não autorizadas.


## 22. Refinamento visual e revisão de formulários

A etapa de refinamento visual, microinterações, acessibilidade e auditoria de inputs está planejada em [`frontend_visual_refinement.md`](./frontend_visual_refinement.md). Consultar esse documento antes de alterar estilos globais, componentes de formulário ou páginas nesta etapa. Ele complementa, mas não substitui, os requisitos de cada tela em `/design/screens`.
