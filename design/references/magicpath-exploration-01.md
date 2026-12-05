# Exploração visual 01 — Login e Dashboard

**Data:** 2026-12-05  
**Ferramenta:** MagicPath  
**Projeto:** [services_api — Login e Dashboard](https://www.magicpath.ai/files/479976342516011008)  
**Status:** Wireframes estruturais iniciais — não aprovados para implementação.

## Objetivo

Fazer uma primeira exploração de hierarquia e composição para as telas Login e Dashboard existentes no frontend. Esta etapa não é um redesign final nem uma especificação de pixels. O foco foi tornar explícita uma possível estrutura visual antes de discutir acabamento.

## Referências do projeto consideradas

- `docs/frontend_guide.md`: direção Dark Technical, tema escuro fixo, densidade equilibrada, uso de tokens, preferência por listas para dados operacionais, responsividade e acessibilidade.
- `design/screens/login/README.md`: preservar autenticação, estados e controles existentes.
- `design/screens/dashboard/README.md`: respeitar dados e permissões reais do endpoint.
- Implementação atual: `frontend/src/pages/LoginPage.tsx`, `frontend/src/pages/HomePage.tsx`, `frontend/src/styles/globals.css`.
- Contrato do dashboard: `frontend/src/modules/dashboard/types/dashboard.types.ts` e `backend/src/modules/dashboard/dashboard.service.ts` / `dashboard.repository.ts`.

## Login — exploração inicial

A composição mantém o foco no formulário, com marca discreta, título direto, campos claramente identificados e ação principal destacada.

Pontos a avaliar:
- A tela atual já é simples; o ganho deve vir de refinamento de hierarquia, tipografia, largura do formulário, superfícies e estados de foco.
- Evitar ilustração decorativa ou painel lateral sem função.
- Preservar email, senha, revelar/ocultar senha, estado de envio, erro da API e navegação após autenticação.
- A composição ainda precisa ser testada em viewport mobile e com mensagens de erro extensas.

## Dashboard — exploração inicial

A exploração introduz uma sidebar e separa o conteúdo em resumo e atividade recente. A intenção é aproximar a interface de uma ferramenta operacional, não de uma landing page.

Pontos a avaliar:
- A sidebar está alinhada à estrutura descrita no guia, mas as rotas de Services, Tasks, Notes e Users não devem ser apresentadas como destinos funcionais enquanto não existirem. A navegação deve refletir permissões e rotas reais.
- Os indicadores ilustrados representam apenas os três agrupamentos atualmente exibidos: serviços visíveis, tarefas em aberto e anotações. Os números desenhados no wireframe são **fictícios** e não podem ser usados na implementação.
- O layout precisa acomodar os estados loading, erro, ausência parcial de dados, conteúdo longo e diferentes permissões.
- A API retorna coleções completas por status; a tela atual exibe apenas parte dos registros recentes. A exploração visual não resolve essa questão de payload/performance.
- Avaliar se as listas devem ser independentes ou se uma composição com maior prioridade para tarefas em aberto ajuda mais o usuário. Essa decisão depende da finalidade operacional, não apenas da estética.

## Decisões ainda em aberto

- Se a sidebar deve aparecer já nesta fase ou somente quando as demais rotas estiverem implementadas.
- Se o dashboard deve priorizar tarefas em aberto, serviços recentes ou manter a hierarquia atual.
- Proporções, espaçamentos, tamanhos tipográficos e comportamento responsivo.
- Tratamento detalhado de estados de foco, erro, carregamento e listas vazias.

## Próxima revisão

1. Revisar o wireframe no MagicPath.
2. Corrigir hierarquia e conteúdo antes de adicionar detalhes visuais.
3. Registrar decisões aprovadas nos briefings individuais.
4. Só então preparar o mockup visual de alta fidelidade e implementar.

**Importante:** nenhum código do frontend foi alterado nesta exploração.
