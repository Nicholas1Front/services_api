# Exploração visual 01 — Login e Dashboard

**Data:** 2026-12-05  
**Ferramenta:** MagicPath  
**Projeto:** [services_api — Login e Dashboard](https://www.magicpath.ai/files/479976342516011008)  
**Status:** Wireframes estruturais usados como referência para a primeira implementação visual.

## Objetivo

Explorar hierarquia e composição para as telas Login e Dashboard existentes no frontend. O foco foi estabelecer uma direção visual antes de discutir acabamento.

## Referências do projeto consideradas

- `docs/frontend_guide.md`: direção Dark Technical, tema escuro fixo, densidade equilibrada, uso de tokens, preferência por listas para dados operacionais, responsividade e acessibilidade.
- `design/screens/login/README.md`: preservar autenticação, estados e controles existentes.
- `design/screens/dashboard/README.md`: respeitar dados e permissões reais do endpoint.
- Implementação: `frontend/src/pages/LoginPage.tsx`, `frontend/src/pages/HomePage.tsx`, `frontend/src/styles/globals.css`.
- Contrato do dashboard: `frontend/src/modules/dashboard/types/dashboard.types.ts` e `backend/src/modules/dashboard/dashboard.service.ts` / `dashboard.repository.ts`.

## Login — composição de referência

A composição mantém o foco no formulário, com marca discreta, título direto, campos claramente identificados e ação principal destacada.

A primeira implementação:
- Refinou a hierarquia entre marca, título, texto auxiliar e formulário.
- Manteve uma superfície simples para o formulário, sem ilustração ou gradientes decorativos.
- Preservou email, senha, revelar/ocultar senha, estado de envio, erro da API e navegação após autenticação.
- Utiliza os tokens de tema existentes em vez de introduzir uma paleta paralela.

## Dashboard — composição de referência

A exploração introduziu uma sidebar e separou o conteúdo em resumo e atividade recente, aproximando a interface de uma ferramenta operacional.

A primeira implementação:
- Incluiu sidebar fixa no desktop e drawer em telas menores.
- Exibiu somente Dashboard como rota funcional; as demais áreas previstas no guia não foram apresentadas como links ativos porque ainda não possuem rotas implementadas.
- Manteve os indicadores baseados nos três agrupamentos existentes: serviços visíveis, tarefas em aberto e anotações. Os números desenhados no wireframe eram fictícios e não foram usados.
- Organizou serviços e tarefas em listas compactas e manteve as anotações em uma seção separada.
- Preservou os estados de loading, erro, ausência parcial de dados e permissões.

## Decisões de implementação

- O wireframe é uma referência de composição e hierarquia, não uma especificação pixel-perfect.
- Cores, tipografia, bordas e espaçamentos usam os tokens e componentes já existentes no frontend.
- Não foram adicionadas dependências.
- O contrato da API e as regras de acesso do backend não foram alterados.
- A implementação não resolve a otimização do payload do endpoint; essa questão permanece registrada para avaliação futura.

## Próxima revisão

1. Executar o build do frontend.
2. Validar login e dashboard no navegador em desktop e mobile.
3. Conferir estados de loading, erro e listas vazias.
4. Comparar a implementação com a composição no MagicPath e ajustar o que não funcionar na prática.

**Branch:** `feat/frontend-auth-pages`  
**Importante:** esta é a primeira implementação visual; o refinamento final depende da validação no navegador.
