# Meu perfil — Briefing de design

**Status:** Wireframe estrutural criado no MagicPath; aguardando revisão e aprovação.

## Objetivo

Permitir que qualquer usuário autenticado consulte e atualize os próprios dados sem depender de um administrador.

## Acesso e navegação

- A área da conta fica no rodapé da sidebar, identificada pelo nome do usuário autenticado.
- Ao clicar, navegar para a página Meu perfil.
- O layout mantém a sidebar global e o conteúdo principal segue a estrutura Dark Technical já usada no Dashboard.

## Dados e regras de negócio

Endpoints existentes:
- `GET /api/users/me`: carregar o perfil atual.
- `PATCH /api/users/me`: atualizar o próprio perfil.

Dados exibidos conforme a resposta real: nome, email, role, createdAt e updatedAt. A página pode priorizar nome, email e role; datas de auditoria não precisam ocupar destaque visual.

O usuário pode alterar:
- Nome.
- Email.
- Senha (opcional; enviar somente quando desejar trocar).

O role é somente leitura, inclusive para ADMIN. Não mostrar campo editável nem sugerir que o usuário pode alterar o próprio papel. Nunca carregar senha atual no formulário.

## Interação proposta

- Exibir os dados em uma superfície simples e organizada.
- A ação “Editar perfil” abre um modal reutilizável de edição.
- O modal contém nome, email e senha opcional. A senha começa vazia e deve ter indicação de que pode ficar em branco para manter a atual.
- Ao salvar: desabilitar ações durante o envio; apresentar erros próximos aos campos; fechar modal e atualizar o contexto/cache de autenticação após sucesso.
- Cancelar fecha sem alterar dados.

## Estados

- Loading do perfil.
- Erro com ação de tentar novamente.
- Modal de edição aberto, validação, envio e erro.
- Sucesso após atualização.
- Layout responsivo e navegação por teclado.

## Referência visual

Projeto MagicPath: [services_api — Login e Dashboard](https://www.magicpath.ai/files/479976342516011008), frame “03 — Perfil do usuário | wireframe”.

O wireframe usa dados ilustrativos apenas para indicar campos. O role mostrado deve ser preenchido pelo perfil real da sessão.

## Restrições

- Não permitir alteração do próprio role.
- Não expor senha.
- Não adicionar upload de avatar, preferências ou outros campos sem suporte no backend.
- Não tratar permissões visuais como substitutas da autorização da API.
