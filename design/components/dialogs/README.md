# Padrões de Dialog — Design e UX

**Status:** Base reutilizável implementada; validação visual final será feita durante a implementação da página Meu perfil.

## Objetivo

Padronizar o comportamento visual e funcional dos modais usados em diferentes módulos, evitando que cada tela implemente fluxos inconsistentes.

## Dialog de criação e edição

Estrutura sugerida:
1. Título contextual (por exemplo, “Editar perfil” ou “Novo usuário”).
2. Descrição curta explicando o objetivo.
3. Campos do formulário com labels, validação e mensagens de erro.
4. Rodapé com Cancelar e ação principal.
5. Estado de envio que bloqueia submissões duplicadas.

O componente compartilhado resolve apenas estrutura, acessibilidade e comportamento comum. Os campos, validações e regras de domínio ficam nos módulos. Reutilizar o mesmo formulário para criar/editar somente quando os campos e as regras forem compatíveis.

### Componentes implementados

- `components/ui/dialog.tsx`: primitives reutilizáveis `Dialog`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription`, `DialogTrigger` e `DialogClose`. Usar para formulários e interações comuns.
- `components/ui/alert-dialog.tsx`: primitives acessíveis de `AlertDialog`, incluindo estrutura, título, descrição, cancelamento e ação.
- `components/shared/ConfirmDialog.tsx`: confirmação pronta para uso com título, descrição, rótulos configuráveis, estado pendente e callback de confirmação.

A composição do formulário deve continuar na página ou no módulo que conhece os campos e as regras. Não criar um componente genérico que tente controlar validação, mutation ou campos de domínios diferentes.

## Dialog de exclusão/ação destrutiva

Estrutura sugerida:
1. Título que deixa explícita a ação.
2. Identificação do registro afetado.
3. Consequência concreta da operação.
4. Ações Cancelar e Excluir.
5. Estado de execução com botão destrutivo desabilitado.

Exemplo de texto:
“Esta ação excluirá [nome] ([email]) e removerá seu acesso ao workspace. Não poderá ser desfeita. Deseja continuar?”

Não usar confirmação genérica como “Tem certeza?” sem identificar o objeto e o efeito.

O `ConfirmDialog` mantém o diálogo aberto até que o componente responsável pelo fluxo altere `open`. Isso permite fechá-lo somente após o sucesso da mutation e mantê-lo aberto quando ocorrer um erro. Durante o envio, os controles ficam desabilitados e o fechamento é bloqueado.

## Comportamento comum

- Usar os componentes Radix UI já disponíveis pela dependência `radix-ui`, estilizados com os tokens do projeto.
- Gerenciar foco e permitir navegação por teclado.
- Permitir cancelar sem executar mutation.
- Fechar após sucesso, atualizar/invalidate cache e apresentar feedback.
- Manter o modal aberto quando a mutation falhar para que a pessoa possa corrigir ou tentar novamente.
- Não usar `window.alert` ou `window.confirm`.
- A autorização da ação deve ser validada pelo backend; abrir um modal não significa que a ação está permitida.
- Não adicionar dependências novas somente para implementar modais.

## Referência

MagicPath: frame “06 — Padrões de modal | criar, editar e excluir” no projeto [services_api — Login e Dashboard](https://www.magicpath.ai/files/479976342516011008).
