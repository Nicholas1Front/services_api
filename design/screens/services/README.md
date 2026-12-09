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
- O detalhe agrega até 100 Tasks por serviceId e até 100 Notes por referência; a API mantém os filtros de autorização e cada seção possui loading/empty/error independente.
- Tasks e Notes relacionadas abrem seus respectivos detalhes; a lista informa quando existem mais de 100 resultados.
- Ações de editar/excluir Service aparecem somente para o owner, e a API também valida essa propriedade.
- Pendente: executar build/lint no ambiente local e validar visualmente em desktop/mobile.


## Limite atual dos seletores

Os filtros e formulários que precisam listar proprietários, serviços ou tarefas carregam até 100 opções por consulta, respeitando o limite máximo do endpoint. Em workspaces com mais de 100 registros, algumas opções podem não aparecer nesses seletores, mesmo existindo no backend. A listagem principal continua paginada normalmente. Uma evolução futura deve usar seletores com busca/paginação remota, sem alterar as permissões.



## Navegação contextual e conteúdo relacionado

O detalhe do serviço deve funcionar como ponto de acompanhamento do trabalho associado. Além dos dados e permissões já descritos, incluir:

- **Tasks relacionadas:** listar somente tarefas que a API permitir que o usuário consulte, com título, status e responsável/data quando disponíveis. Cada item abre o detalhe da task.
- **Notes relacionadas:** listar somente notes retornadas pela API para referência ao serviço. Cada item abre a leitura/detalhe da note quando disponível.
- O proprietário do serviço, inclusive o ADMIN que o criou, terá o contexto agregado previsto para o serviço. Isso não transforma propriedade em permissão para editar/excluir tasks ou notes de terceiros.
- ADMIN pode consultar conforme as regras de visibilidade existentes, mas as ações de edição/exclusão continuam obedecendo às regras específicas de cada módulo.
- Cada seção tem loading, empty e error próprios; falha em uma seção não bloqueia o restante do detalhe.
- Se os filtros/contratos atuais não forem suficientes para carregar essas relações com segurança, não buscar todos os registros e filtrar no frontend. Avaliar o contrato do backend antes da implementação.

A task vinculada deve abrir sua própria rota, e a referência de note ao serviço deve apontar para o detalhe do serviço quando o usuário tiver acesso.


## Regra consolidada de acesso e conteúdo agregado

ADMIN pode consultar todos os Services, Tasks e Notes. Isso não significa que todo ADMIN possa alterar qualquer Service.

- O proprietário do Service é o responsável por editar, excluir e gerenciar a visibilidade.
- A API valida ownerId em updateService, deleteService e nas operações de visibilidade. A criação continua ADMIN-only; ADMIN não proprietário consulta globalmente, mas não recebe ações de escrita.
- Para usuários comuns, a consulta de Service depende de owner ou role autorizada.
- No painel agregado, buscar Tasks por serviceId e Notes por referência services + entityId. ADMIN vê todas as correspondências; usuário comum vê Tasks que passam pelas regras de visibilidade e Notes próprias.
- Criar Task continua restrito ao owner do Service. O criador da Task é o owner do Service. Edição geral fica com criador/responsável; alteração de responsável/data e exclusão ficam com criador.
- ADMIN não proprietário pode consultar o Service e seu conteúdo agregado, mas não deve receber ações de alteração que pertençam ao owner/creator segundo a regra de produto.

**Auditoria adicional:** o backend atual de Notes permite qualquer usuário autenticado criar uma Note para qualquer entidade existente, pois valida existência, mas não verifica se o autor pode consultar a entidade referenciada. Notes comuns continuam visíveis apenas ao autor; ADMIN vê todas. Decidir se a criação de Note deve validar também o acesso à referência.

Cada seção agregada tem loading, vazio e erro independentes. Não filtrar registros no cliente para simular autorização.
