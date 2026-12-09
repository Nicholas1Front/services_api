# Services — Design e fluxo

**Status:** Implementação inicial concluída na branch feat/frontend-services-tasks-notes; validação local de build e QA pendente.

## Objetivo

Permitir que administradores gerenciem os serviços e que cada usuário encontre os serviços aos quais tem acesso. A tela deve funcionar como uma área operacional, não como um catálogo de cards.

## Usuários e permissões

A API é a fonte de verdade para autorização.

| Ação | Quem pode executar |
| --- | --- |
| Listar serviços visíveis | Qualquer usuário autenticado |
| Consultar detalhes | ADMIN, proprietário ou papel incluído na visibilidade |
| Criar serviço | ADMIN |
| Editar dados e status | ADMIN |
| Excluir serviço | ADMIN |
| Gerenciar visibilidade | Somente proprietário do serviço |

A regra de visibilidade é importante: ser ADMIN não substitui ser proprietário para editar a visibilidade. O proprietário é definido na criação e não pode ser alterado pela API.

## Contrato disponível

- Listagem: `GET /services/find-services-by-filters`
- Detalhe: `GET /services/:id`
- Criação: `POST /services`
- Edição: `PATCH /services/:id`
- Exclusão: `DELETE /services/:id`
- Adicionar papéis: `POST /services/:id/visibility`
- Substituir papéis: `PUT /services/:id/visibility`

Filtros: `title`, `status`, `ownerId`, `page`, `limit`. A listagem retorna paginação real. Status válidos: `PENDING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`.

Campos: título (1–150), descrição opcional (até 2.000), status. A API não oferece busca por conteúdo da descrição, ordenação customizada nem alteração de proprietário.

## Estrutura da tela

### Listagem

- Cabeçalho editorial compacto: título “Services”, uma frase curta explicando o escopo e ação “New service” apenas para ADMIN.
- Faixa de filtros horizontal: campo de título, status e, para ADMIN, proprietário. A busca é aplicada explicitamente, sem disparar requisição a cada tecla.
- Abaixo dos filtros, linha de contexto com total de resultados e indicação discreta de atualização.
- Tabela/lista operacional, sem cards por serviço. Colunas: serviço (título e trecho da descrição), status, proprietário, visibilidade e criado em.
- Linha inteira abre o detalhe; menu de ações separado não deve disparar a navegação.
- Paginação baseada no objeto retornado pelo backend.

### Detalhe

- Cabeçalho com breadcrumb Services / título, status e ações alinhadas à permissão.
- Conteúdo dividido em duas áreas: descrição e informações do serviço; painel de acesso com papéis autorizados.
- Para ADMIN, editar dados e excluir.
- Para proprietário, editar a visibilidade dos papéis. A interface deve explicar que usuários de um papel só verão o serviço quando o papel estiver liberado.
- Não mostrar controles desabilitados como se fossem operações disponíveis. Se o usuário não puder alterar a visibilidade, exibir a relação de papéis em modo de leitura.

### Formulário

Dialog de criação/edição com título, descrição e status. Criação inicia em PENDING, seguindo o default do backend. Edição envia somente campos alterados. A visibilidade fica em uma interação separada no detalhe para não misturar permissões com os dados básicos do serviço.

Exclusão usa `ConfirmDialog`, identificando o serviço e informando que tarefas vinculadas também serão removidas pela relação em cascata do backend. Não prometer recuperação.

## Linguagem visual

- Dark Technical, densidade equilibrada e superfícies discretas.
- Lista/tabela como estrutura principal; evitar cards repetidos por registro.
- Status como badge semântico moderado, sempre acompanhado de texto.
- Título e descrição devem formar o foco da primeira coluna; metadados ficam em segundo plano.
- Ações secundárias ficam em menu contextual; criação é a única ação primária no cabeçalho.
- Nenhum gráfico ou indicador decorativo.

## Estados

- Loading: skeleton de linhas com as mesmas colunas.
- Empty sem filtros: explicar que ainda não há serviços e oferecer criação apenas ao ADMIN.
- Empty com filtros: informar que nenhum serviço corresponde aos filtros e oferecer limpar.
- Error: mensagem clara e ação para tentar novamente.
- Acesso negado/não encontrado: mensagem neutra sem revelar a existência de serviço não visível.
- Mutations: bloquear duplo envio, manter o diálogo aberto em erro e atualizar listagem/detalhe/dashboard após sucesso.

## Responsividade e acessibilidade

Em telas estreitas, converter a tabela em linhas empilhadas com título primeiro e metadados abaixo, sem esconder status ou proprietário. Filtros podem quebrar em duas linhas. Todos os menus, diálogos e filtros devem funcionar por teclado e ter rótulos acessíveis.

## Decisões que não devem ser inventadas no frontend

- Não oferecer alteração do proprietário.
- Não criar status além dos quatro definidos pelo backend.
- Não oferecer filtros por descrição ou data.
- Não presumir que todo ADMIN pode gerenciar a visibilidade de qualquer serviço.
- Não exibir serviços que a API não retornou.


## Situação da implementação

- Listagem operacional com filtros explícitos, paginação real, estados de carregamento/erro/vazio e versão responsiva.
- Detalhes disponíveis em rota própria (/services/:serviceId); a seleção de uma linha abre diretamente essa rota.
- Formulário de criação/edição reutiliza o componente Dialog existente.
- Exclusão reutiliza ConfirmDialog e informa sobre a remoção em cascata das tarefas.
- A gestão de visibilidade é separada e só aparece para o proprietário, inclusive quando o usuário também é ADMIN.
- Pendente: executar build/lint no ambiente local e validar visualmente em desktop/mobile.


## Limite atual dos seletores

Os filtros e formulários que precisam listar proprietários, serviços ou tarefas carregam até 100 opções por consulta, respeitando o limite máximo do endpoint. Em workspaces com mais de 100 registros, algumas opções podem não aparecer nesses seletores, mesmo existindo no backend. A listagem principal continua paginada normalmente. Uma evolução futura deve usar seletores com busca/paginação remota, sem alterar as permissões.
