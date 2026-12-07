# Meu perfil — Briefing de design

**Status:** Primeira implementação frontend concluída; aguardando validação visual e funcional no ambiente local.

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

## Implementação frontend — primeira versão

- Rota protegida: `/profile`.
- Os dados de nome, email e papel vêm do usuário autenticado no `AuthProvider`, carregado por `GET /api/users/me`; não há uma segunda chamada redundante na página.
- O modal utiliza os componentes compartilhados `Dialog` e `DialogContent`.
- A mutation usa `useUpdateOwnUser` e atualiza o cache da sessão para refletir as mudanças na página e na identificação da conta.
- A edição envia somente os campos realmente alterados. A senha permanece opcional, exige confirmação, respeita o mínimo de 8 caracteres e o limite de 72 bytes do backend.
- O papel é apresentado como informação somente leitura e nunca faz parte do payload.
- A área de conta no rodapé da sidebar do Dashboard agora navega para Meu perfil.

A página ainda precisa de validação visual em desktop/mobile e execução local de lint/build. Não considerar a etapa aprovada antes desses testes.
