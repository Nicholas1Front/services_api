# Login — Briefing de design

<badge>Briefing inicial · aguardando exploração</badge>

## Objetivo

Permitir que uma pessoa autorizada entre no sistema de forma rápida, clara e segura, sem distrações ou elementos que não contribuam para a autenticação.

## Contexto funcional existente

A primeira versão da tela já foi implementada em `frontend`. O design deverá evoluir visualmente sem alterar o contrato de autenticação ou remover comportamentos existentes.

- Campos de email e senha.
- Validação básica dos campos.
- Estado de envio e prevenção de submissões duplicadas.
- Exibição de erros retornados pela API.
- Controle para revelar/ocultar a senha.
- Tema escuro fixo.

Antes da implementação de qualquer mudança, conferir o comportamento atual no código.

## Direção visual

Aplicar Dark Technical com densidade equilibrada e minimalismo funcional. A tela deve transmitir confiabilidade e foco, com identidade visual própria. Evitar o padrão genérico de formulário centralizado sobre um fundo com gradientes, brilhos ou ilustrações decorativas sem função.

## Pontos para explorar no MagicPath

- Composição da tela e posicionamento do formulário.
- Relação entre marca/nome do produto e formulário.
- Hierarquia entre título, texto auxiliar, campos e ação principal.
- Tratamento visual dos campos, foco e botão de revelar senha.
- Uso sutil de superfícies, bordas e cor de destaque.
- Comportamento em desktop e mobile.

## Estados obrigatórios

- Inicial, com campos vazios.
- Foco nos campos.
- Senha visível e oculta.
- Envio em andamento.
- Erro de validação/autenticação.
- Layout em largura reduzida.

## Restrições

- Não adicionar login social ou recursos que não existam no backend.
- Não armazenar ou exibir senha em texto por padrão.
- Não remover mensagens de erro nem feedback de carregamento.
- Manter acessibilidade por teclado, labels e foco visível.

## Aprovação

- [ ] Proposta visual explorada no MagicPath.
- [ ] Fluxo e estados revisados com Product Design.
- [ ] Desktop e mobile avaliados.
- [ ] Design aprovado e artefatos adicionados.
- [ ] Implementação comparada com o modelo aprovado.

**Status atual:** briefing criado. Ainda não existe mockup aprovado.
