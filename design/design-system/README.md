# Design System

Este documento será a referência para decisões visuais compartilhadas entre as telas do `services_api`.

## Direção aprovada

- Estilo Dark Technical.
- Densidade de informação equilibrada.
- Minimalismo funcional.
- Tema escuro fixo.

## Princípios

- Priorizar legibilidade, hierarquia e previsibilidade.
- Usar contraste entre superfícies para organizar a interface.
- Reservar cores de destaque para ações, foco e estados semânticos.
- Manter tipografia, espaçamento, raios, bordas e ícones consistentes.
- Evitar decoração que não ajude a compreender ou executar uma tarefa.
- Projetar estados interativos e responsividade junto com o estado padrão.

## Tokens e implementação

A implementação técnica dos tokens permanece em `frontend/src/styles/globals.css`. Este documento registra as decisões de design e não deve criar uma segunda fonte de valores conflitante.

Os valores concretos de cores, tipografia, espaçamento, raios e elevação serão revisados e documentados após a exploração visual no MagicPath. Até essa aprovação, usar os tokens já existentes no frontend e evitar inventar uma nova paleta diretamente nos componentes.

## Componentes

Os padrões compartilhados serão registrados aqui conforme forem aprovados, incluindo:

- Botões e ações.
- Campos e formulários.
- Navegação, sidebar e header.
- Tabelas, listas e indicadores.
- Badges e estados.
- Dialogs, menus e feedback.
- Skeletons, estados vazios e mensagens de erro.

Não documentar componentes apenas por antecipação. Adicionar decisões quando houver uma proposta validada e necessidade real de reutilização.


## Refinamento visual em andamento

A etapa atual está detalhada em `docs/frontend_visual_refinement.md`. As decisões compartilhadas para esta etapa são:

- Manter Dark Technical e tema escuro fixo.
- Melhorar distinção entre fundo, superfícies, áreas agrupadas e conteúdo interativo com tokens semânticos.
- Reservar cor primária para ação/foco/seleção; estados semânticos devem continuar distinguíveis também por texto ou ícone.
- Usar divisores e espaçamento para estruturar listas e formulários antes de recorrer a novos cards.
- Aplicar microinterações discretas somente a controles e mudanças reais de estado.
- Respeitar `prefers-reduced-motion`, foco visível, teclado e responsividade.
- Manter inputs coerentes com o tipo de dado e com os limites dos contratos backend.

Os valores concretos dos tokens serão revisados no CSS global e registrados aqui após a inspeção da implementação. Não criar valores paralelos diretamente nos componentes.
