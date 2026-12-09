# Tasks — Design e fluxo

**Status:** Implementação inicial concluída na branch feat/frontend-services-tasks-notes; validação local de build e QA pendente.

## Objetivo

Dar visibilidade ao trabalho pendente e permitir que criadores e responsáveis atualizem tarefas conforme suas permissões. A tela deve priorizar acompanhamento e ação, não transformar tarefas em cartões decorativos.

## Usuários e permissões

| Ação | Quem pode executar |
| --- | --- |
| Listar/consultar | ADMIN, criador, responsável ou usuário autorizado pela visibilidade da tarefa e do serviço |
| Criar | Proprietário do serviço relacionado |
| Editar título, descrição, status e observações | Criador ou responsável |
| Alterar responsável | Somente criador |
| Alterar data de entrega | Somente criador |
| Excluir | Somente criador |

Para um usuário comum visualizar a tarefa por papel, o papel precisa estar presente tanto na visibilidade da tarefa quanto na visibilidade do serviço. ADMIN, criador e responsável possuem acesso direto. A API não possui endpoint para editar a visibilidade depois da criação.

## Contrato disponível

- Listagem: `GET /tasks/find-tasks-by-filters`
- Detalhe: `GET /tasks/:id`
- Criação: `POST /tasks`
- Edição: `PATCH /tasks/:id`
- Data de entrega: `PATCH /tasks/:id/delivery-date`
- Exclusão: `DELETE /tasks/:id`

Filtros: `title`, `status`, `serviceId`, `assignedToId`, `page`, `limit`. Status: `PENDING`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`, `CANCELLED`.

Campos: título (1–150), descrição obrigatória (1–2.000), status, serviço, responsável opcional, data de entrega opcional, observações opcionais (até 2.000) e papéis de visibilidade. Na criação, os papéis devem ser não vazios e estar contidos na visibilidade configurada para o serviço.

## Estrutura da tela

### Listagem

- Cabeçalho “Tasks” com descrição curta e ação “New task” somente quando houver serviço pertencente ao usuário que permita criação.
- Filtros: título, status, serviço e responsável. A busca é aplicada explicitamente.
- A listagem principal usa linhas, agrupadas visualmente por separadores sutis; não usar Kanban como padrão porque o backend oferece paginação e filtros, mas não um endpoint de movimentação/ordenação por coluna.
- Colunas: tarefa (título e serviço), status, responsável, entrega e atualização.
- Ação de abrir detalhe não deve conflitar com o menu contextual.
- Paginação real da API.

### Detalhe

- Cabeçalho com breadcrumb, título e status.
- Área principal com descrição e observações.
- Faixa de metadados: serviço, criador, responsável, data de entrega e datas de criação/atualização.
- Ações disponíveis mudam conforme o usuário: responsável pode atualizar os campos gerais; somente criador pode reatribuir, alterar data de entrega ou excluir.
- Para ações não permitidas, mostrar o valor em modo de leitura. Não apresentar botões que só falhariam no backend.

### Criação/edição

Dialog de criação com serviço, título, descrição, responsável, status, data, observações e papéis. A seleção de papéis deve ser limitada aos papéis habilitados no serviço selecionado. Não presumir que o responsável pode ser escolhido sem carregar uma lista real de usuários.

Na edição, separar as permissões: os campos gerais podem ser editados por criador/responsável; responsável e data de entrega só aparecem como editáveis para o criador. O endpoint de data é separado e deve ser chamado pela função de API correspondente.

## Linguagem visual

- Lista operacional como visão principal; não criar quadro Kanban sem suporte específico.
- Status tem presença visual clara, mas sem grandes blocos coloridos.
- Título é o elemento de maior peso; nome do serviço e responsável são metadados.
- Tarefas bloqueadas devem ser distinguíveis por texto e badge, não apenas cor.
- Detalhe com hierarquia de documento de trabalho, sem mosaico de cards.

## Estados

- Loading: skeleton de linhas.
- Empty: distinguir ausência total de tarefas de ausência após filtros.
- Error: mensagem e retry.
- Formulário sem serviços elegíveis: explicar que só o proprietário de um serviço pode criar tarefas.
- Serviço selecionado sem papéis de visibilidade: impedir criação até que o serviço tenha papéis permitidos, pois o backend exige pelo menos um.
- Mutation em andamento: desabilitar ações relacionadas e evitar envio duplicado.
- Após alteração, invalidar lista, detalhe, tarefas do serviço e dashboard.

## Responsividade e acessibilidade

No mobile, cada linha se transforma em bloco compacto com título, status e metadados essenciais. Filtros empilham. Ações devem ter rótulos acessíveis, e a edição de status não pode depender de arrastar/soltar.

## Decisões que não devem ser inventadas no frontend

- Não criar status adicionais.
- Não permitir que ADMIN altere tarefa que não criou ou não está atribuída a ele, salvo quando a regra do backend permitir; ADMIN só tem visibilidade ampla, não bypass geral de edição.
- Não oferecer alteração de visibilidade após criação.
- Não oferecer alteração de responsável ou data a um responsável que não seja o criador.
- Não usar Kanban como fluxo principal sem endpoint e decisão de produto específicos.


## Situação da implementação

- Listagem operacional com filtros, paginação, estados e responsividade; a linha abre diretamente os detalhes em (/tasks/:taskId).
- Criação limita os serviços aos quais o usuário é proprietário e os papéis aos habilitados no serviço.
- Edição respeita criador/responsável; data de entrega usa o endpoint separado e somente o criador pode alterá-la.
- Exclusão só é apresentada ao criador. A visibilidade não é editável após a criação.
- O detalhe apresenta o Service pai como link somente quando a regra de acesso ao Service permite a consulta; sem acesso, não revela o título e mostra estado neutro. A listagem também oculta o título do Service quando a permissão direta não existe.
- O detalhe agrega até 100 Notes próprias (ou todas para ADMIN) por referência à Task.
- Notes relacionadas abrem a rota de leitura contextual da anotação.
- Limitação do contrato atual: a listagem de usuários é ADMIN-only. Por isso, o seletor de responsável só é apresentado quando um ADMIN está criando/atribuindo uma tarefa. Um proprietário não-ADMIN pode criar a tarefa sem responsável, mas não consegue escolher outro usuário sem um endpoint de consulta de usuários autorizado para esse fluxo. Isso não altera a autorização do backend.
- Pendente: executar build/lint no ambiente local e validar visualmente em desktop/mobile.


## Limite atual dos seletores

A seleção de serviços e usuários carrega até 100 opções por consulta, respeitando o limite máximo dos endpoints atuais. Em workspaces com mais de 100 registros, opções posteriores podem não aparecer. A listagem de tarefas continua usando paginação real; uma evolução futura pode adotar seletores com busca/paginação remota.



## Navegação contextual e registros relacionados

No detalhe da task, além do conteúdo já previsto:

- **Service relacionado:** exibir o serviço pai como link para `/services/:serviceId`, somente se o usuário puder consultá-lo.
- **Notes relacionadas:** listar notes cuja referência aponta para a task, respeitando a regra de consulta de Notes (ADMIN consulta todas; demais usuários somente as próprias). Cada note abre sua leitura/detalhe quando disponível.
- A task não deve conceder acesso ao serviço nem às notes relacionadas. Cada destino e cada query devem respeitar sua autorização própria.
- O ADMIN pode ter visibilidade da task conforme a regra atual, mas isso não libera edição/exclusão. As permissões de edição permanecem com criador/responsável conforme a matriz acima.
- O criador/proprietário do serviço não herda permissões sobre a task apenas por ser proprietário do serviço.
- Loading, vazio e erro de cada relação devem ser tratados independentemente do conteúdo principal.

Se a API não oferecer uma consulta segura para notes por referência à task, registrar a lacuna e avaliar endpoint/ajuste backend; não carregar notes de outros usuários para filtragem no navegador.


## Matriz de acesso e navegação relacionada

- ADMIN consulta todas as Tasks. Usuários comuns consultam Tasks se forem criadores, responsáveis ou tiverem role autorizada simultaneamente na Task e no Service pai.
- Criar Task: somente owner do Service. O backend atribui o owner como creator.
- Editar campos gerais: criador ou responsável.
- Alterar responsável/data de entrega ou excluir: somente criador.
- A visibilidade da Task não é editável após a criação.

No detalhe, buscar Notes por referência tasks + entityId=taskId. ADMIN verá Notes de todos os autores; usuário comum verá somente as próprias Notes. O Service pai deve ser consultado/navegado com sua própria regra de acesso; não presumir que visualizar a Task concede automaticamente qualquer outra permissão.

Um ADMIN não proprietário pode consultar a Task, mas não ganha permissão de edição/exclusão por ser ADMIN. A mesma regra vale para o conteúdo relacionado: cada módulo mantém sua própria autorização.
