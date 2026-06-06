# IARA GAMES — Loja arcade brasileira

## Páginas
- `index.html` — Home (obrigatória).
- `pages/loja.html` — Loja/Catálogo com busca, filtros, destaques e modais.
- `pages/carrinho.html` — Carrinho de compras com quantidade, remoção, cupom e resumo.
- `pages/cadastro.html` — Cadastro de jogador/Fase 07 com validação, rascunho local e consulta de endereço.
- `pages/suporte.html` — Suporte com formulário, validações e resumo final.
- `pages/sobre.html`, `pages/login.html`, `pages/fase6.html` — páginas auxiliares padronizadas.

## O que foi aplicado
- **Identidade visual**: logo na navbar (somente logo), paleta neon e tipografia (Audiowide/Orbitron títulos; Inter textos).
- **React via CDN**: componentes reaproveitados para manter o mesmo padrão nas páginas.
- **Bootstrap 5**: grid responsivo, cards, forms, badges, modals, toast, breadcrumb e utilities.
- **CSS organizado**: estilos consolidados em `css/custom.css`; HTML fica em cada página correspondente.
- **Loja aprimorada**: curadoria maior de jogos brasileiros com filtros por categoria, busca por texto e cards detalhados.
- **Carrinho de compras**: itens persistidos em `localStorage`, edição de quantidade, remoção, cupom e finalização simulada.
- **Cadastro completo**: máscara de telefone/CEP, progresso do preenchimento, senha confirmada, rascunho em `localStorage` e modal de confirmação.
- **Área dinâmica da Fase 07**: cadastro de jogador com endereço de entrega/comunidade ligado ao fluxo da plataforma.
- **API de endereço**: integração com ViaCEP para buscar endereço por CEP e buscar CEP por UF/cidade/logradouro, com lista de opções quando houver múltiplos resultados.
- **Serviço separado**: chamadas ao ViaCEP ficam em `js/viacep-service.js`; `js/cadastro.js` cuida da interação da tela.
- **Responsividade**: ajustes mobile no shell, hero, cards, loja, formulário e navegação lateral.
- **Semântica**: `header`, `nav`, `main`, `footer`, e headings em ordem.
- **Acessibilidade**: skip link, `aria-current="page"`, foco visível, `alt` descritivo, labels, validação com feedback e JS nativo do Bootstrap.
- **Contraste/legibilidade**: corpo de texto claro, botões neon com destaque, preço verde.

## Estrutura principal
- `css/custom.css` — arquivo único de estilos do projeto.
- `js/iara-shell.js` — shell React compartilhado entre as páginas internas.
- `js/carrinho.js` — armazenamento e regras do carrinho de compras.
- `js/viacep-service.js` — serviço de consulta ao ViaCEP.
- `js/cadastro.js` — comportamento do cadastro, validações, progresso e feedback visual.
- `js/suporte.js` — comportamento do formulário de suporte.
- `img/` — imagens e logo usados no layout.

## Como rodar
Abra `index.html` em um navegador.

Para testar a busca de endereço no cadastro, mantenha a conexão com a internet ativa, pois o ViaCEP é consultado por `fetch`.

## Fase 6 (ajustada)
- Arquivo do fluxo: `node-red/iara-games-fase6-fluxo-ajustado.json`.
- Estrutura usada: `ui_form -> change -> template -> HTTP Request -> switch -> ui_text/ui_toast`.
- Ajuste feito para manter a entrega mais próxima do conteúdo visto em aula.
