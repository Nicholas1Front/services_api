# Notes — Design e fluxo

**Status:** Implementação inicial concluída na branch feat/frontend-services-tasks-notes; validação local de build e QA pendente.

## Objetivo

Oferecer um espaço simples para registrar contexto e observações vinculadas a usuários, serviços ou tarefas. Notes é uma área de consulta e manutenção de registros, não um editor de documentos complexo.

## Usuários e permissões

| Ação | Quem pode executar |
| --- | --- |
| Listar/consultar | ADMIN vê todas; demais usuários veem somente as próprias |
| Criar | Qualquer usuário autenticado |
| Editar | Somente autor da anotação |
| Excluir | Somente autor da anotação |

Mesmo ADMIN não pode editar ou excluir anotações de outra pessoa. A listagem de ADMIN pode filtrar por autor; para usuários comuns, o filtro de autor não é apresentado porque a API ignora essa dimensão e restringe o resultado ao próprio usuário.

## Contrato disponível

- Listagem: `GET /notes/find-notes-by-filters`
- Detalhe: `GET /notes/:id`
- Criação: `POST /notes`
- Edição: `PATCH /notes/:id`
- Exclusão: `DELETE /notes/:id`

Filtros: `title`, `entityId`, `entityTable`, `userId`, `page`, `limit`. A busca é por título; não há busca por conteúdo.

Campos: título (1–150), conteúdo (1–10.000), referência obrigatória (`entityTable` e `entityId`). Entidades permitidas: `users`, `services`, `tasks`.

## Estrutura da tela

### Listagem

- Cabeçalho “Notes”, com frase de apoio e ação “New note”.
- Barra de filtros: título, tipo de referência e, somente para ADMIN, autor.
- Conteúdo em lista vertical de registros, não em grade. Cada item mostra título, trecho do conteúdo, tipo e nome da referência, autor e data de atualização.
- A referência deve ser clicável somente quando houver uma rota de destino implementada para a entidade; até lá, apresentar como metadado legível sem link quebrado.
- Paginação real da API.
- Não criar pastas, tags, notificações, lembretes, anexos ou editor rico: nada disso existe no modelo/contrato atual.

### Editor

Dialog de criação/edição com título, conteúdo em textarea e seleção da referência.
- Referência: escolher primeiro o tipo (Usuário, Serviço ou Tarefa), depois selecionar uma entidade carregada por API real.
- A lista de serviços e tarefas deve respeitar a visibilidade retornada pelo backend.
- Para referências a usuários, usuários comuns só devem receber a própria conta como opção; ADMIN pode consultar usuários pela API administrativa.
- Na edição, título e conteúdo são editáveis pelo autor; a referência permanece fixa porque o endpoint de update não aceita `entityId` nem `entityTable`.
- Exibir limite de caracteres de forma discreta e validar antes do envio.

### Leitura

A lista deve permitir expandir o conteúdo completo sem sair da página. Manter texto legível e quebras de linha; evitar renderização HTML de conteúdo do usuário. O editor não precisa de toolbar ou formatação rica.

## Linguagem visual

- Lista vertical com divisores discretos e ritmo tipográfico consistente.
- Título com destaque, trecho de conteúdo em segundo plano e referência em metadado.
- Sem grade de cards, pastas coloridas, ícones decorativos ou aparência de aplicativo de notas genérico.
- O conteúdo da anotação deve ser o foco; o restante fornece contexto.

## Estados

- Loading: skeleton de linhas de texto.
- Empty inicial: explicar que ainda não existem anotações e oferecer “New note”.
- Empty com filtro: informar que não houve correspondência e permitir limpar filtros.
- Error: mensagem e retry.
- Sem entidades para referência: explicar que é necessário existir um usuário/serviço/tarefa selecionável.
- Após criar/editar/excluir, atualizar listagem, detalhe e dashboard.
- Erros de autorização devem manter o conteúdo digitado e apresentar mensagem próxima ao formulário.

## Responsividade e acessibilidade

A lista mantém largura de leitura confortável. Em telas estreitas, metadados podem quebrar em linhas adicionais; não truncar conteúdo completo quando o item estiver expandido. Dialog deve ter título, descrição, labels, foco visível e uso por teclado.

## Decisões que não devem ser inventadas no frontend

- Não adicionar pastas, tags, anexos, notificações, datas de lembrete ou compartilhamento.
- Não permitir alterar referência durante a edição, pois o endpoint não aceita esses campos.
- Não apresentar busca por conteúdo, pois o backend filtra somente por título.
- Não permitir edição/exclusão de nota alheia, nem mesmo para ADMIN.


## Situação da implementação

- Lista vertical com filtros por título e tipo de referência; filtro por autor somente para ADMIN.
- Conteúdo expande na própria lista, mantendo texto simples e quebras de linha.
- Criação exige referência real a usuário, serviço ou tarefa; na edição, a referência fica fixa.
- Edição e exclusão são exibidas somente para o autor, inclusive quando o leitor é ADMIN.
- Referências para serviços e tarefas apontam para as respectivas telas de detalhes somente quando a consulta da entidade correspondente está disponível para a conta; referências a usuários permanecem como metadados até existir uma rota de detalhe de usuário.
- Na listagem, os links de referência dependem das entidades retornadas pelas consultas de opções (limite atual de 100); a tela de detalhe da Note faz uma consulta individual da referência e pode oferecer o link mesmo quando a entidade não está entre as primeiras 100 opções.
- A rota `/notes/:noteId` apresenta leitura contextual da anotação e só oferece links para Service/Task quando a API permite consultar a entidade referenciada; em Notes referenciadas a Task, o Service pai aparece apenas quando também está autorizado.
- Nenhuma funcionalidade de pastas, tags, anexos, notificações ou lembretes foi adicionada.
- Pendente: executar build/lint no ambiente local e validar visualmente em desktop/mobile.


## Limite atual dos seletores

O editor carrega até 100 serviços, tarefas e usuários por consulta, respeitando o limite máximo dos endpoints. Em bases maiores, referências posteriores podem não aparecer no seletor mesmo existindo. A listagem de anotações permanece paginada. Para eliminar essa limitação será necessário um seletor com busca/paginação remota usando os filtros já disponíveis.



## Navegação contextual e referência

A note mantém sua referência imutável, mas a leitura deve facilitar a navegação pelo contexto relacionado:

- Exibir a entidade referenciada (usuário, serviço ou task) com link para a respectiva rota quando ela existir e o usuário tiver acesso.
- Para referência a uma task, mostrar o service pai como contexto adicional somente se a task e o service forem retornados/autorizados.
- Para referência a um service, não listar automaticamente todas as tasks e notes do serviço dentro de cada note; manter a note focada e oferecer o link para o detalhe do service, onde fica a visão agregada.
- A regra de Notes não muda: usuários comuns consultam somente as próprias; ADMIN pode consultar todas; somente o autor pode editar/excluir, inclusive quando o leitor é ADMIN.
- A referência não concede permissão sobre a entidade de destino. Tratar 403/404 com estado neutro e não revelar dados da entidade.
- Se ainda não houver rota de detalhe de usuário, a referência a usuário permanece como metadado não clicável.

A navegação deve ser clara e discreta, sem transformar o conteúdo da note em um grande conjunto de cards.


## Matriz de acesso e navegação relacionada

- ADMIN consulta todas as Notes, independentemente do autor.
- Usuário comum consulta somente Notes próprias.
- Qualquer usuário autenticado pode criar Note referenciando uma entidade existente.
- Somente o autor pode editar ou excluir, inclusive quando o leitor é ADMIN.
- A Note não concede acesso à entidade referenciada; o link só deve navegar quando a rota existir e a API permitir a consulta.

No detalhe de Service, ADMIN verá Notes de todos os autores que referenciam aquele Service; usuário comum verá somente as próprias Notes correspondentes. No detalhe de Task, aplica-se a mesma regra filtrando pela referência à Task.

**Ponto de auditoria do backend:** hoje createNote valida que a entidade referenciada existe, mas não valida se o autor tem permissão para consultá-la. Decidir se essa validação adicional faz parte da regra de produto. Não presumir que a criação da Note conceda acesso ao Service ou Task.
