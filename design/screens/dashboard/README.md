# Dashboard — Briefing de design

**Status:** Exploração estrutural 01 criada — aguardando revisão e aprovação.

## Objetivo

Oferecer uma visão operacional rápida e personalizada para o usuário autenticado, permitindo entender o que exige atenção e acessar as áreas principais do sistema.

## Contexto funcional existente

A primeira versão da tela já consome `GET /api/dashboard` e apresenta informações de serviços, tarefas e anotações conforme a visibilidade aplicada pelo backend.

A proposta visual deve considerar os dados e limites reais da resposta. Não criar indicadores, gráficos, ações ou informações que não tenham suporte nos contratos atuais.

Antes de fechar o layout, conferir novamente:

- Estrutura real da resposta do endpoint.
- Regras de visibilidade por usuário/papel.
- Status e campos realmente disponíveis para serviços e tarefas.
- Conteúdo e ordenação das anotações recentes.
- Estados de carregamento, erro e ausência de registros.

## Direção visual

Aplicar Dark Technical, densidade equilibrada e minimalismo funcional. O dashboard deve parecer uma ferramenta de trabalho, não uma landing page ou painel genérico de métricas.

## Exploração 01 no MagicPath

Foi criado um wireframe estrutural com proposta de sidebar, resumo e áreas de atividade recente.

- [Abrir o projeto no MagicPath](https://www.magicpath.ai/files/479976342516011008)
- Registro da exploração: [magicpath-exploration-01.md](../../references/magicpath-exploration-01.md)

**Atenção:** os números apresentados no wireframe são fictícios e servem apenas para representar a hierarquia dos indicadores. Não representam dados reais do banco/API. Os itens de navegação adicionais são previstos no guia, mas não devem ser tratados como rotas já implementadas.

## Princípios de conteúdo

- Priorizar informações que ajudem a decidir o que fazer em seguida.
- Manter rótulos e status claros; não depender apenas das cores.
- Evitar gráficos decorativos e métricas sem ação associada.
- Não transformar cada dado em um card independente.
- Preservar espaço para evolução da navegação, sem desenhar módulos ainda inexistentes como se estivessem prontos.

## Estados obrigatórios

- Carregamento inicial.
- Erro ao carregar e ação de tentar novamente.
- Dashboard sem serviços, tarefas ou anotações.
- Dados parciais (por exemplo, uma seção sem registros e outras preenchidas).
- Conteúdo com nomes/títulos longos.
- Diferentes permissões e quantidades de dados.
- Layout em largura reduzida.

## Observação técnica

A implementação atual recebe a coleção retornada pelo endpoint, embora a interface exiba apenas uma parte dos registros recentes. A proposta visual não deve esconder essa consideração de performance. Em uma etapa futura, avaliar paginação/limites ou agregações no backend se o volume justificar.

## Aprovação

- [ ] Estrutura de conteúdo e prioridades revisadas.
- [ ] Wireframe revisado e hierarquia aprovada.
- [ ] Dados e permissões conferidos com o backend.
- [ ] Estados e responsividade avaliados.
- [ ] Mockup visual aprovado e artefatos registrados.
- [ ] Implementação comparada com o modelo aprovado.

**Status atual:** exploração estrutural inicial criada; ainda não existe mockup aprovado.
