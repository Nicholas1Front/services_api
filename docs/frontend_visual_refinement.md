# Refinamento visual e revisão de interação do frontend

> **Branch:** `feat/navigation-and-ui-polish`  
> **Objetivo:** elevar o conforto visual e a consistência da interface sem abandonar a direção Dark Technical, comprometer a legibilidade ou alterar regras de negócio.

Este documento deve ser consultado durante toda a etapa. A implementação será incremental, com commits pequenos ou médios agrupados por valor entregue.

## 1. Direção visual

Manter o estilo **Dark Technical**, minimalista e funcional, mas com melhor acabamento visual:

- Reforçar a hierarquia entre fundo, superfícies, seções e elementos interativos.
- Melhorar contraste de textos secundários, bordas, divisores e estados semânticos.
- Usar a cor primária de forma consistente em ações principais, seleção, links e foco; cores de sucesso, alerta e erro somente para seus significados.
- Diferenciar grupos de conteúdo com espaçamento, títulos, superfícies e bordas, sem transformar toda seção em um card.
- Manter densidade equilibrada e boa leitura em desktop e telas menores.
- Não espalhar cores hexadecimais ou valores isolados pelos componentes: tokens globais continuam sendo a fonte de verdade.
- Não introduzir gradientes, sombras pesadas, excesso de badges ou elementos decorativos sem função.

A revisão dos tokens deve respeitar o tema escuro fixo já definido pelo projeto. Qualquer ajuste de paleta deve ser centralizado em `frontend/src/styles/globals.css` e refletido no Design System.

## 2. Animações e microinterações

Usar CSS/Tailwind e os componentes já instalados. Não adicionar biblioteca de animação nesta etapa.

### Aplicar quando houver interação ou mudança de estado
- Hover, focus-visible, active e disabled de botões, links, navegação, linhas e controles.
- Entrada/saída de dialogs, menus e drawers.
- Expansão e recolhimento de seções.
- Feedback de seleção, carregamento e ações concluídas, sem atrasar a operação.

### Regras
- Preferir transições curtas e discretas em `opacity`, `transform`, cor e borda.
- Não animar continuamente elementos sem necessidade.
- Evitar animações que provoquem reflow ou prejudiquem listas/tabelas extensas.
- Não atrasar navegação, submissão, feedback ou disponibilidade de conteúdo.
- Respeitar `prefers-reduced-motion` em todos os efeitos não essenciais.
- Manter foco, teclado e acessibilidade durante transições.
- Não aplicar animação de entrada individual a cada linha ou card de listagens grandes.

## 3. Inputs e formulários

Auditar todos os formulários e campos das páginas e módulos. A validação deve refletir o contrato real do backend e o significado do campo.

### Regras gerais
- Definir `type`, `inputMode`, `min`, `max`, `step`, `maxLength`, `required` e `autoComplete` quando forem aplicáveis.
- Campos numéricos devem rejeitar valores que não façam sentido para o domínio; usar controles e validação adequados, não apenas aparência numérica.
- Para números inteiros, não aceitar frações; para valores decimais, respeitar a precisão e a faixa do contrato.
- Não aplicar filtros numéricos a campos de texto livre, nomes, títulos, senhas ou identificadores que possam legitimamente conter outros caracteres.
- E-mails devem usar semântica de e-mail e validação coerente; senhas devem preservar os caracteres digitados e respeitar os limites reais do backend.
- Campos de data devem usar controles de data e validar limites/ordem quando a regra de negócio exigir.
- Erros devem aparecer junto ao campo, com rótulo acessível e estado visual que não dependa apenas da cor.
- Não apagar silenciosamente entradas inválidas; prevenir quando seguro ou apresentar erro claro, preservando a possibilidade de correção.
- Evitar máscaras ou bibliotecas novas se atributos nativos e validações simples forem suficientes.
- Validação no frontend melhora a experiência, mas o backend continua sendo a autoridade e deve validar novamente os dados.

### Auditoria por domínio
Revisar, no mínimo:
- Login e perfil: email, nome, senha e confirmação/alteração de senha, conforme os campos existentes.
- Usuários: nome, email, senha e papel.
- Services: título, descrição e campos de status/visibilidade existentes.
- Tasks: título, descrição, status, responsável e datas.
- Notes: título, conteúdo e campos de referência.
- Filtros e paginação: números de página/limite e filtros de texto/seleção.

Não inventar campos, regras, faixas ou formatos que não estejam definidos nos contratos atuais.

## 4. Revisão de CSS e comportamento

Durante a implementação, revisar:
- Responsividade, overflow horizontal/vertical e largura mínima.
- Estados hover, focus, active, disabled, loading, erro e vazio.
- Contraste e legibilidade de texto secundário e elementos desabilitados.
- Alinhamento, espaçamento, consistência de altura dos controles e hierarquia de títulos.
- Dialogs, menus, drawer mobile, navegação por teclado e fechamento.
- Botões de submit, prevenção de envio duplicado e feedback de mutation.
- Campos controlados, valores iniciais, limpeza de filtros e comportamento de paginação.
- Erros de console ou padrões CSS que gerem comportamento inesperado, quando verificáveis no código.

Corrigir apenas problemas comprovados e relacionados ao escopo. Não alterar autorização, regras de domínio, contratos de API ou fluxos funcionais sem necessidade e sem registrar a decisão.

## 5. Organização das entregas

Ordem sugerida:
1. Documentação desta etapa (este arquivo).
2. Tokens globais, estados de foco e microinterações compartilhadas.
3. Componentes de formulário e controles compartilhados.
4. Auditoria e correções dos formulários por módulo/página.
5. Refinamento visual das páginas e layout, em grupos coerentes.
6. Revisão final de responsividade, acessibilidade e regressões.

Cada commit deve:
- Ter escopo claro e tamanho pequeno/médio.
- Usar prefixo convencional, por exemplo `docs(frontend)`, `style(frontend)`, `fix(frontend)` ou `feat(frontend)`.
- Ser conferido contra este documento e os documentos específicos da tela/módulo.
- Evitar misturar mudanças visuais amplas com correções de regra de negócio.

## 6. Critérios de conclusão

- [ ] Paleta e tokens coerentes, sem cores arbitrárias espalhadas nos componentes.
- [ ] Hierarquia e separação visual melhoradas sem excesso de cards/decoração.
- [ ] Microinterações consistentes e respeitando redução de movimento.
- [ ] Formulários auditados com tipos, limites e validações compatíveis com os contratos.
- [ ] Nenhum campo de texto legítimo restringido indevidamente.
- [ ] Erros acessíveis e próximos aos respectivos campos.
- [ ] Layout revisado em larguras desktop e mobile.
- [ ] Navegação, dialogs, filtros, paginação e estados de mutations revisados.
- [ ] Build e lint executados; testes pertinentes executados quando disponíveis.
- [ ] Resultado e limitações documentados antes de considerar a etapa concluída.

## 7. Fora do escopo

- Adicionar biblioteca de animação sem necessidade comprovada.
- Redesenhar a arquitetura ou reescrever componentes funcionais sem justificativa.
- Alterar contratos ou regras de negócio apenas para facilitar a UI.
- Considerar validação frontend como substituta da validação backend.
- Introduzir tema claro, preferência de tema ou mudança na identidade aprovada.


## 8. Progresso da implementação

### Entregas realizadas

- [x] Documento de escopo criado antes das alterações visuais.
- [x] Guia do frontend e Design System vinculados a este plano.
- [x] Tokens do tema escuro refinados no CSS global para aumentar a separação entre fundo, cards, popovers e sidebar, além de reforçar bordas, inputs e texto secundário.
- [x] Transições globais discretas para controles interativos e animação curta de entrada do conteúdo principal.
- [x] Dialogs com transições de abertura/fechamento; drawers mobile com entrada suave nas telas que possuem navegação própria.
- [x] Campos com estados globais consistentes de hover, foco, disabled e aria-invalid.
- [x] Filtros, cabeçalhos de tabelas e linhas de Notes com superfícies/divisores mais perceptíveis, sem converter as listagens em grades de cards.
- [x] Campos de senha de usuário/perfil alinhados ao mínimo de 8 caracteres e limite de 72 bytes do backend, mantendo validação de bytes com `TextEncoder`.
- [x] Select de serviço e checkboxes de papéis da Task bloqueados durante o envio para evitar alteração visual do formulário enquanto a mutation está em andamento.

### Resultado da primeira auditoria de inputs

- Email usa `type="email"`, `required` e normalização/validação compatível com o backend.
- Nome de usuário tem limite de 100 caracteres.
- Títulos de Service, Task e Note têm limite de 150 caracteres.
- Descrição de Service tem limite de 2.000; descrição e observações de Task também respeitam 2.000.
- Conteúdo de Note respeita 10.000 caracteres.
- Campos de data usam o controle nativo `type="date"`; não foi encontrada regra de negócio que justifique impor uma data mínima/máxima adicional.
- **Não existem campos numéricos de digitação nas telas/formulários atuais.** A paginação é controlada por botões e os parâmetros numéricos `page`/`limit` não são digitados pelo usuário. Portanto, não foi adicionado filtro numérico artificial a campos que não são numéricos.
- As validações do backend permanecem obrigatórias; atributos HTML e verificações frontend são apenas a primeira camada de experiência.

### Ainda pendente

- Revisar os detalhes das páginas de detalhe e os estados visuais restantes após validação no navegador.
- Conferir formulários e estados de erro/empty/loading de cada módulo após a primeira rodada.
- Fazer validação local de build, lint e testes; esta etapa não foi executada no ambiente do usuário.
- Fazer inspeção visual em desktop e mobile no navegador.
