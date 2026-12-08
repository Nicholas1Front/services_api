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
