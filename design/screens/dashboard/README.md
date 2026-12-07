# Dashboard — Briefing de design

**Status:** Primeira implementação visual aplicada em `feat/frontend-auth-pages` — aguardando validação no navegador.

## Objetivo

Oferecer uma visão operacional rápida e personalizada para o usuário autenticado, permitindo entender o que exige atenção e acessar as áreas principais do sistema.

## Contexto funcional existente

A tela consome `GET /api/dashboard` e apresenta informações de serviços, tarefas e anotações conforme a visibilidade aplicada pelo backend.

A implementação deve respeitar:

- Estrutura real da resposta do endpoint.
- Regras de visibilidade por usuário/papel.
- Status e campos realmente disponíveis para serviços e tarefas.
- Conteúdo e ordenação das anotações recentes.
- Estados de carregamento, erro e ausência de registros.

Não criar indicadores, gráficos, ações ou informações que não tenham suporte nos contratos atuais.

## Direção visual

Aplicar Dark Technical, densidade equilibrada e minimalismo funcional. O dashboard deve parecer uma ferramenta de trabalho, não uma landing page ou painel genérico de métricas.

## Referência no MagicPath

O wireframe estrutural apresenta uma sidebar, resumo e áreas de atividade recente.

- [Abrir o projeto no MagicPath](https://www.magicpath.ai/files/479976342516011008)
- Registro da exploração: [magicpath-exploration-01.md](../../references/magicpath-exploration-01.md)

A implementação usa o wireframe como referência de composição e hierarquia, adaptando os detalhes aos tokens e componentes existentes. Não é uma reprodução pixel a pixel.

## Decisões da primeira implementação

- Sidebar fixa no desktop e drawer em telas menores.
- Somente Dashboard aparece como navegação funcional, pois é a única rota de módulo implementada nesta etapa. Não exibir destinos falsos para Services, Tasks, Notes ou Users.
- Os três indicadores usam os agrupamentos reais da resposta: serviços visíveis, tarefas em aberto e anotações.
- Os números são calculados com os dados retornados pela API; nenhum valor de exemplo do wireframe foi utilizado.
- Serviços e tarefas aparecem em listas compactas, com status e metadados disponíveis no contrato.
- Anotações aparecem em uma seção própria, mantendo título, conteúdo, data e tipo de referência.

## Estados preservados

- Carregamento inicial.
- Erro ao carregar e ação de tentar novamente.
- Dashboard sem serviços, tarefas ou anotações.
- Dados parciais.
- Conteúdo com nomes/títulos longos.
- Diferentes permissões e quantidades de dados.
- Layout em largura reduzida.

## Observação técnica

O endpoint retorna coleções completas por status, embora a interface mostre somente uma parte dos registros recentes. A implementação visual não altera esse contrato. Em uma etapa futura, avaliar paginação/limites ou agregações no backend se o volume justificar.

## Validação pendente

- [x] Estrutura e hierarquia inicial aplicadas.
- [x] Dados e permissões alinhados ao contrato atual.
- [x] Navegação sem destinos não implementados.
- [ ] Conferir visualmente em desktop, tablet e mobile.
- [ ] Testar loading, erro, listas vazias e dados parciais.
- [ ] Ajustar detalhes após validação no navegador.

**Implementação:** `frontend/src/pages/HomePage.tsx` na branch `feat/frontend-auth-pages`.
