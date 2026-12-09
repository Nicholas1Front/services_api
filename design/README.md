# Design

Esta pasta reúne as diretrizes visuais, decisões de UX e modelos aprovados do frontend do `services_api`.

O desenvolvimento visual acontece antes da implementação: primeiro entendemos a experiência e exploramos propostas; depois aprovamos e registramos o modelo; por fim, implementamos e comparamos o resultado com o design.

## Direção visual

- **Estilo:** Dark Technical.
- **Densidade:** equilibrada.
- **Abordagem:** minimalista e funcional.
- **Tema:** escuro fixo, sem alternância light/dark.
- **Objetivo:** interface profissional de ferramenta de trabalho, com personalidade própria e sem aparência de template genérico.

### Características esperadas

- Hierarquia visual clara e tipografia bem definida.
- Superfícies escuras com diferenças sutis entre fundo, painéis e elementos elevados.
- Cor de destaque usada com intenção, não aplicada indiscriminadamente.
- Bordas discretas e separação de conteúdo por estrutura e espaçamento.
- Informação suficiente para o trabalho diário, sem poluição ou compactação excessiva.
- Ícones consistentes e funcionais.
- Estados de interação, carregamento, erro, vazio e permissões tratados como parte do design.
- Responsividade sem perder a hierarquia e a legibilidade.

Não usar preto absoluto, azul em todos os elementos, gradientes chamativos, sombras pesadas ou grandes quantidades de cards como atalhos visuais. Referências a ferramentas conhecidas devem inspirar qualidade e consistência, não resultar em cópias.

## Ferramentas do processo

### Product Design

Usado para estruturar requisitos, mapear fluxos, definir estados, avaliar hierarquia e usabilidade e revisar propostas.

### MagicPath

Usado para explorar direções visuais, montar layouts, iterar sobre telas e preparar modelos para aprovação.

As ferramentas não definem regras de negócio. Validar sempre as propostas contra os endpoints, permissões e dados reais do backend.

## Processo por tela

1. Definir objetivo, usuários, ações, dados e permissões.
2. Mapear conteúdo, hierarquia, navegação, responsividade e estados.
3. Criar propostas visuais e iterar com Product Design e MagicPath.
4. Revisar a proposta com os critérios do `docs/frontend_guide.md`.
5. Registrar aqui o modelo aprovado, referências e decisões.
6. Implementar no frontend somente após aprovação.
7. Comparar a implementação com o modelo e validar acessibilidade, lint e build.

## Estrutura

```text
design/
├── README.md
├── design-system/
│   └── README.md
├── references/
│   ├── README.md
│   └── users-and-permissions-01.md
├── screens/
│   ├── login/
│   │   └── README.md
│   ├── dashboard/
│   │   └── README.md
│   ├── profile/
│   │   └── README.md
│   ├── users/
│   │   └── README.md
│   ├── services/
│   │   └── README.md
│   ├── tasks/
│   │   └── README.md
│   └── notes/
│       └── README.md
└── components/
    └── dialogs/
        └── README.md
```

- [Design system](./design-system/README.md): decisões visuais compartilhadas.
- [Referências](./references/README.md): referências e observações.
- [Login](./screens/login/README.md): briefing da tela de autenticação.
- [Dashboard](./screens/dashboard/README.md): briefing da tela inicial autenticada.
- [Meu perfil](./screens/profile/README.md): consulta e edição do perfil próprio.
- [Services](./screens/services/README.md): listagem, detalhe, status e visibilidade por papel.
- [Tasks](./screens/tasks/README.md): acompanhamento, atribuição, prazos e permissões de edição.
- [Notes](./screens/notes/README.md): lista vertical, editor simples e referências a entidades.
- [Usuários](./screens/users/README.md): administração de contas, roles e permissões.
- [Padrões de Dialog](./components/dialogs/README.md): modais de criação, edição e confirmação destrutiva.
- [Exploração visual 02](./references/users-and-permissions-01.md): wireframes de perfil, usuários e permissões.

## Status dos artefatos

Os documentos de Services, Tasks e Notes registram a arquitetura de experiência, permissões, estrutura e estados, mas ainda **não representam mockups visuais aprovados**. A exploração visual e a validação no MagicPath permanecem pendentes antes da implementação das páginas.



## Navegação contextual e motion

As telas de detalhe de Services, Tasks e Notes devem formar uma rede de contexto navegável, respeitando a autorização de cada entidade:

- Service: lista de tasks vinculadas e notes referenciadas ao service.
- Task: link para o service pai e lista de notes referenciadas à task.
- Note: link para a entidade referenciada (user, service ou task), quando houver rota e acesso; exibir contexto relacionado adicional somente quando retornado pela API e autorizado.
- Dashboard: tornar clicáveis apenas itens que representam registros individuais com destino válido; métricas e gráficos permanecem informativos.

O frontend não deve inferir autorização por relacionamento, papel ou autoria. As queries precisam consumir respostas já filtradas pelo backend; nunca carregar registros indiscriminadamente para filtrar no cliente. ADMIN pode consultar conforme as regras atuais, mas não recebe poderes extras de edição. Notes continuam editáveis/excluíveis apenas pelo autor. O proprietário do service não herda permissões sobre tasks/notes associadas.

### Animações

Direção: motion discreto e funcional, nunca decorativo. Preferir CSS/Tailwind nativos no primeiro momento, sem instalar biblioteca de animação. Aplicar transições curtas a hover/focus/active, expansão de seções, abertura/fechamento de dialogs e feedback de carregamento quando isso melhorar a compreensão da interação.

- Animar principalmente opacity e transform; evitar animar propriedades que provoquem reflow contínuo.
- Não atrasar navegação, feedback, submissões ou disponibilidade do conteúdo para aguardar animações.
- Respeitar `prefers-reduced-motion`, removendo ou reduzindo movimento não essencial.
- Evitar animações repetitivas, parallax, bounce, efeitos de entrada em cada linha e transições longas.
- Manter foco, leitura por tecnologia assistiva e interação por teclado durante transições.
- Adotar biblioteca somente se surgir requisito concreto que CSS não resolva de forma simples (por exemplo, transições coordenadas complexas entre layouts).

## Matriz de consulta, alteração e navegação agregada

**ADMIN tem consulta global, não autorização global de escrita.** A interface deve separar claramente os dois conceitos.

- ADMIN consulta todos os Services, Tasks e Notes.
- Usuário comum consulta Services se for owner ou tiver role incluída na visibilidade.
- Usuário comum consulta Tasks se for criador, responsável ou tiver role incluída tanto na Task quanto no Service pai.
- Usuário comum consulta somente as próprias Notes; ADMIN consulta Notes de todos os autores.
- Task: somente owner do Service cria. Criador e responsável editam campos gerais; somente criador altera responsável/data e exclui.
- Note: qualquer autenticado pode criar referência a uma entidade existente; somente autor edita/exclui.

**Divergência conhecida a resolver no backend:** a regra de produto esperada para Service é owner-only em edição/exclusão, mas a implementação atual de updateService e deleteService verifica apenas ADMIN. A gestão de visibilidade já verifica owner. Corrigir e testar a API antes do release se owner-only for confirmado.

### Consultas das áreas agregadas
- Service: Tasks por serviceId; Notes por referência services + entityId. ADMIN recebe todas as correspondências; usuário comum recebe somente resultados autorizados pela API (Tasks visíveis e Notes próprias).
- Task: Service pai e Notes por referência tasks + entityId; cada destino/consulta mantém sua própria autorização.
- Note: link para a referência quando houver rota e acesso, sem expandir todas as relações.
- Dashboard: somente registros individuais com rota de detalhe devem ser clicáveis.

Seção relacionada tem loading/empty/error independente. Não filtrar permissões no navegador, nem revelar registros por mensagens de erro.

Motion: manter CSS/Tailwind, microinterações discretas e prefers-reduced-motion.
