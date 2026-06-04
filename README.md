# IARA GAMES — Loja arcade brasileira

## Páginas
- `index.html` — Home (obrigatória).
- `pages/loja.html` — Loja/Catálogo com busca, filtros, destaques e modais.
- `pages/cadastro.html` — Cadastro com validação, rascunho local e consulta de endereço.
- `pages/suporte.html` — Suporte com formulário, validações e resumo final.
- `pages/sobre.html`, `pages/login.html`, `pages/fase6.html` — páginas auxiliares padronizadas.

## O que foi aplicado
- **Identidade visual**: logo na navbar (somente logo), paleta neon e tipografia (Audiowide/Orbitron títulos; Inter textos).
- **React via CDN**: componentes reaproveitados para manter o mesmo padrão nas páginas.
- **Bootstrap 5**: grid responsivo, cards, forms, badges, modals, toast, breadcrumb e utilities.
- **CSS organizado**: estilos consolidados em `css/custom.css`; HTML fica em cada página correspondente.
- **Loja aprimorada**: curadoria maior de jogos brasileiros com filtros por categoria, busca por texto e cards detalhados.
- **Cadastro completo**: máscara de telefone/CEP, progresso do preenchimento, senha confirmada, rascunho em `localStorage` e modal de confirmação.
- **API de endereço**: integração com ViaCEP para buscar endereço por CEP e buscar CEP por UF/cidade/logradouro.
- **Responsividade**: ajustes mobile no shell, hero, cards, loja, formulário e navegação lateral.
- **Semântica**: `header`, `nav`, `main`, `footer`, e headings em ordem.
- **Acessibilidade**: skip link, `aria-current="page"`, foco visível, `alt` descritivo, labels, validação com feedback e JS nativo do Bootstrap.
- **Contraste/legibilidade**: corpo de texto claro, botões neon com destaque, preço verde.

## Estrutura principal
- `css/custom.css` — arquivo único de estilos do projeto.
- `js/iara-shell.js` — shell React compartilhado entre as páginas internas.
- `js/cadastro.js` — comportamento do cadastro e integração ViaCEP.
- `js/suporte.js` — comportamento do formulário de suporte.
- `img/` — imagens e logo usados no layout.

## Como rodar
Abra `index.html` em um navegador.

Para testar a busca de endereço no cadastro, mantenha a conexão com a internet ativa, pois o ViaCEP é consultado por `fetch`.

## Fase 6 (ajustada)
- Arquivo do fluxo: `node-red/iara-games-fase6-fluxo-ajustado.json`.
- Estrutura usada: `ui_form -> change -> template -> HTTP Request -> switch -> ui_text/ui_toast`.
- Ajuste feito para manter a entrega mais próxima do conteúdo visto em aula.
