# Exploração visual 02 — Perfil, Usuários e permissões

**Ferramenta:** MagicPath  
**Projeto:** [services_api — Login e Dashboard](https://www.magicpath.ai/files/479976342516011008)  
**Status:** Wireframes estruturais criados; aguardando revisão e aprovação.

## Objetivo

Definir a experiência de perfil próprio, administração de usuários, acesso negado e padrões de modal antes de implementar as páginas.

## Fontes funcionais consultadas

- docs/frontend_guide.md
- design/screens/profile/README.md
- design/screens/users/README.md
- design/components/dialogs/README.md
- frontend/src/modules/auth/types/auth.types.ts
- backend/src/modules/users/users.routes.ts
- backend/src/modules/users/users.controller.ts
- backend/src/modules/users/users.schema.ts
- backend/src/modules/users/users.service.ts
- backend/src/modules/users/users.repository.ts

## Frames criados no MagicPath

- **03 — Perfil do usuário:** dados pessoais, papel somente leitura e ação para salvar/editar.
- **04 — Usuários (admin):** sidebar, filtros, tabela, ações e paginação.
- **05 — Acesso negado:** feedback para usuário sem papel ADMIN.
- **06 — Padrões de modal:** formulário de criação/edição e confirmação destrutiva.

## Decisões

- A área de perfil fica no rodapé da sidebar e está disponível a qualquer usuário autenticado.
- O item Users permanece visível e clicável para todos; o acesso à página é restrito por papel e usuários sem ADMIN recebem uma tela explícita de acesso negado.
- O frontend aplica controles de experiência, mas o backend permanece como fonte de verdade para autorização.
- O perfil próprio permite alterar nome, email e senha; o role permanece somente leitura.
- ADMIN pode criar usuários e editar outros usuários, inclusive role; não pode alterar o próprio role nem excluir a própria conta.
- Os modais de formulário e de exclusão têm padrões distintos.
- A tabela representa somente campos e filtros suportados pelo backend.

## Dados ilustrativos

Os nomes, emails, datas e valores de linhas usados nos wireframes são fictícios e servem somente para demonstrar hierarquia e densidade. Não são dados da aplicação.

## Próximos passos

1. Revisar os wireframes e aprovar composição e conteúdo.
2. Ajustar os briefings caso a revisão altere alguma decisão.
3. Implementar o layout e o comportamento reutilizável de autorização/dialogs.
4. Implementar as páginas de perfil e usuários.
5. Validar as permissões e os estados com contas de papéis diferentes.
6. Comparar o resultado renderizado com os wireframes.
