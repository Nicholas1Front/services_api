# Usuários — Briefing de design

**Status:** Primeira implementação frontend concluída; aguardando validação local e revisão visual.

## Objetivo

Permitir que administradores pesquisem, criem, editem e excluam contas e gerenciem os papéis de acesso do workspace.

## Acesso e permissões

- O item “Users” permanece visível na sidebar para todos os usuários autenticados.
- O item pode ser clicado por qualquer usuário.
- Se o papel não for ADMIN, a rota apresenta uma tela de **Acesso não permitido**, explicando que a área é restrita e oferecendo retorno ao Dashboard.
- ADMIN acessa a página completa.
- A restrição visual melhora a experiência, mas o backend continua responsável por autorizar cada operação.

## Endpoints existentes

- `GET /api/users/find-users-by-filters`: listagem paginada; filtros `name`, `email`, `role`, `page` e `limit`.
- `GET /api/users/:id`: detalhe de usuário.
- `POST /api/users`: criar usuário.
- `PATCH /api/users/:id`: editar usuário.
- `DELETE /api/users/:id`: excluir usuário.

Não existe necessidade de criar novos endpoints para esta primeira interface.

## Conteúdo da página

- Título “Usuários” e descrição curta.
- Ação primária “Novo usuário”.
- Campo de busca por nome ou email. O backend aceita os filtros separadamente; a UI deve mapear o texto de busca para os parâmetros adequados, sem inventar um parâmetro `search`.
- Filtro por role com opção “Todos”.
- Tabela/lista com nome, email, role, data de criação e ações.
- Paginação baseada no objeto real retornado pela API: page, limit, total e totalPages.
- Ações por registro: editar e excluir.

Não exibir status de conta, último acesso, avatar ou métricas sem contrato correspondente.

## Criação

Abrir modal com:
- Nome.
- Email.
- Senha.
- Role.

Todos são obrigatórios na criação. Papéis aceitos:
- ADMIN
- DEVELOPER
- DESIGNER
- MARKETING
- QA
- FINANCE
- SALES

A senha respeita a regra do backend: mínimo de 8 caracteres e máximo de 72 bytes UTF-8.

## Edição

Abrir modal preenchido com nome, email e role do usuário selecionado.
- Nome e email podem ser alterados.
- Senha é opcional e começa vazia; só enviar se houver troca desejada.
- Role pode ser alterado pelo administrador ao editar outro usuário.
- Se o registro for o próprio administrador logado, não permitir alteração de role e não apresentar um seletor editável para esse campo.
- Não exibir ou preencher senha atual.

## Exclusão

Abrir modal de confirmação específico, identificando o usuário pelo nome e email e explicando que a conta será removida e perderá acesso ao workspace. Exigir confirmação explícita; botão destrutivo fica desabilitado durante a operação.

O próprio usuário não pode excluir a própria conta. Para a linha do administrador atual, não exibir a ação de exclusão.

## Estados necessários

- Loading inicial e atualização de filtros/paginação.
- Erro de carregamento com retry.
- Lista vazia sem resultados para os filtros.
- Estado sem usuários cadastrados, com ação de criar para ADMIN.
- Erros de validação e erros da API nos modais.
- Mutation em andamento com ações desabilitadas.
- Feedback de sucesso após criar, editar ou excluir.
- Acesso negado para usuários que não sejam ADMIN.
- Layout responsivo; em telas estreitas, permitir scroll horizontal controlado ou apresentação alternativa sem perder as ações.

## Referência visual

Projeto MagicPath: [services_api — Login e Dashboard](https://www.magicpath.ai/files/479976342516011008), frames:
- “04 — Usuários (admin) | wireframe”
- “05 — Acesso negado | wireframe”
- “06 — Padrões de modal | criar, editar e excluir”

Os nomes, emails e datas exibidos no wireframe são fictícios e servem apenas para representar a estrutura.

## Restrições

- Não criar usuário com role fora da lista aceita.
- Não permitir autoexclusão nem alteração do próprio role.
- Não depender apenas da UI para autorização.
- Não inventar filtros ou campos que o backend não oferece.
- Preservar estados acessíveis, feedback e navegação por teclado.


## Implementação frontend — primeira versão

- Rota `/users` protegida para `ADMIN`; demais usuários autenticados visualizam a tela de acesso não permitido.
- O item “Usuários” está presente na navegação lateral de Dashboard, Meu perfil e Administração para todos os usuários autenticados.
- A listagem consome o endpoint paginado existente e apresenta nome, email, papel, data de criação e ações.
- A pesquisa usa `name` ou `email` conforme o texto informado (contém `@` → email; caso contrário → nome), sem adicionar parâmetros inexistentes ao contrato.
- O filtro de papel pode ser combinado com a pesquisa e reinicia a paginação.
- O formulário compartilhado entre criação e edição valida nome, email, papel e senha; na edição, a senha é opcional e os campos sem alteração não são enviados.
- A edição do próprio administrador não permite alterar o papel; a ação de excluir a própria conta não é exibida.
- A exclusão utiliza `ConfirmDialog`, apresenta nome e email da conta afetada e mantém o diálogo aberto durante a operação ou quando a API retorna erro.
- A autorização de rota é feita com `ProtectedRoute`; `RoleGate` também está disponível para ações condicionadas a papel.
- A página possui estados de carregamento, erro com nova tentativa, lista vazia, sucesso e falha de mutation, além de tabela com rolagem horizontal em telas menores.

Arquivos principais:
- `frontend/src/pages/UsersPage.tsx`
- `frontend/src/pages/AccessDeniedPage.tsx`
- `frontend/src/components/shared/RoleGate.tsx`
- `frontend/src/modules/users/components/UserFormDialog.tsx`

A implementação ainda precisa ser validada localmente em desktop e mobile, incluindo lint, build e testes manuais dos fluxos administrativos.
