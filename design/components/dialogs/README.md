# Padrões de Dialog — Design e UX

**Status:** Wireframe estrutural criado no MagicPath; aguardando revisão e aprovação.

## Objetivo

Padronizar o comportamento visual e funcional dos modais usados em diferentes módulos, evitando que cada tela implemente fluxos inconsistentes.

## Dialog de criação e edição

Estrutura sugerida:
1. Título contextual (por exemplo, “Novo usuário” ou “Editar usuário”).
2. Descrição curta explicando o objetivo.
3. Campos do formulário com labels, validação e mensagens de erro.
4. Rodapé com Cancelar e ação principal.
5. Estado de envio que bloqueia submissões duplicadas.

O componente compartilhado deve resolver apenas estrutura, acessibilidade e comportamento comum. Os campos, validações e regras de domínio ficam nos módulos. Reutilizar o mesmo formulário para criar/editar somente quando os campos e as regras forem compatíveis.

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

## Comportamento comum

- Usar Dialog acessível do shadcn/ui.
- Gerenciar foco e permitir teclado.
- Permitir cancelar sem executar mutation.
- Fechar após sucesso, atualizar/invalidate cache e apresentar feedback.
- Manter o modal aberto quando a mutation falhar para que a pessoa possa corrigir ou tentar novamente.
- Não usar window.alert ou window.confirm.
- A autorização da ação deve ser validada pelo backend; abrir um modal não significa que a ação está permitida.

## Referência

MagicPath: frame “06 — Padrões de modal | criar, editar e excluir” no projeto [services_api — Login e Dashboard](https://www.magicpath.ai/files/479976342516011008).
