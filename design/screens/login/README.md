# Login — Briefing de design

**Status:** Primeira implementação visual aplicada em `feat/frontend-auth-pages` — aguardando validação no navegador.

## Objetivo

Permitir que uma pessoa autorizada entre no sistema de forma rápida, clara e segura, sem distrações ou elementos que não contribuam para a autenticação.

## Contexto funcional existente

A tela já possui o fluxo de autenticação implementado. O refinamento visual deve preservar:

- Campos de email e senha.
- Validação básica dos campos.
- Estado de envio e prevenção de submissões duplicadas.
- Exibição de erros retornados pela API.
- Controle para revelar/ocultar a senha.
- Redirecionamento após autenticação e restauração de sessão.
- Tema escuro fixo.

Antes de alterar o fluxo, conferir o comportamento atual no código.

## Direção visual

Aplicar Dark Technical com densidade equilibrada e minimalismo funcional. A tela deve transmitir confiabilidade e foco, com identidade visual própria. Evitar o padrão genérico de formulário centralizado sobre um fundo com gradientes, brilhos ou ilustrações decorativas sem função.

## Referência no MagicPath

A primeira composição estrutural possui marca discreta, título, texto auxiliar, campos de email e senha e ação principal.

- [Abrir o projeto no MagicPath](https://www.magicpath.ai/files/479976342516011008)
- Registro da exploração: [magicpath-exploration-01.md](../../references/magicpath-exploration-01.md)

A implementação atual usa essa composição como referência de hierarquia e proporção, não como reprodução pixel a pixel. O acabamento foi adaptado aos tokens e componentes existentes no frontend.

## Estados preservados

- Inicial, com campos vazios.
- Foco nos campos.
- Senha visível e oculta.
- Envio em andamento.
- Erro de autenticação.
- Verificação/restauração de sessão.
- Layout em largura reduzida.

## Restrições

- Não adicionar login social ou recursos que não existam no backend.
- Não armazenar ou exibir senha em texto por padrão.
- Não remover mensagens de erro nem feedback de carregamento.
- Manter acessibilidade por teclado, labels e foco visível.

## Validação pendente

- [x] Estrutura e hierarquia inicial aplicadas.
- [x] Fluxo de autenticação e estados existentes preservados no código.
- [ ] Conferir visualmente em desktop e mobile.
- [ ] Testar login válido, inválido, envio em andamento e sessão já autenticada.
- [ ] Ajustar detalhes após validação no navegador.

**Implementação:** `frontend/src/pages/LoginPage.tsx` na branch `feat/frontend-auth-pages`.
