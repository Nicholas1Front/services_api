# Login — Briefing de design

**Status:** Exploração estrutural 01 criada — aguardando revisão e aprovação.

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

## Exploração 01 no MagicPath

Foi criada uma primeira composição estrutural com marca discreta, título, texto auxiliar, campos de email e senha e ação principal.

- [Abrir o projeto no MagicPath](https://www.magicpath.ai/files/479976342516011008)
- Registro da exploração: [magicpath-exploration-01.md](../../references/magicpath-exploration-01.md)

A composição ainda é um wireframe, não um mockup final. Proporções, foco, estados e responsividade precisam ser revistos.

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

- [ ] Wireframe revisado.
- [ ] Hierarquia e composição aprovadas.
- [ ] Estados revisados.
- [ ] Desktop e mobile avaliados.
- [ ] Mockup visual aprovado e artefatos registrados.
- [ ] Implementação comparada com o modelo aprovado.

**Status atual:** exploração estrutural inicial criada; ainda não existe mockup aprovado.
