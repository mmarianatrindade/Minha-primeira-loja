(function () {
  'use strict';

  const h = React.createElement;
  const { useState } = React;

  const navItems = [
    { key: 'inicio', label: 'In\u00edcio', href: '../index.html', icon: 'house-fill' },
    { key: 'loja', label: 'Loja', href: 'loja.html', icon: 'controller' },
    { key: 'carrinho', label: 'Carrinho', href: 'carrinho.html', icon: 'cart-fill' },
    { key: 'suporte', label: 'Suporte', href: 'suporte.html', icon: 'life-preserver' },
    { key: 'sobre', label: 'Sobre', href: 'sobre.html', icon: 'info-circle-fill' },
    { key: 'cadastro', label: 'Cadastro', href: 'cadastro.html', icon: 'person-plus-fill' },
    { key: 'login', label: 'Login', href: 'login.html', icon: 'box-arrow-in-right' },
    { key: 'fase6', label: 'Fase 6', href: 'fase6.html', icon: 'diagram-3-fill' }
  ];

  const categoryItems = [
    { label: 'A\u00e7\u00e3o', icon: 'lightning-charge-fill' },
    { label: 'Aventura', icon: 'compass-fill' },
    { label: 'Corrida', icon: 'speedometer2' },
    { label: 'Luta', icon: 'controller' },
    { label: 'Puzzle', icon: 'puzzle-fill' },
    { label: 'RPG', icon: 'stars' }
  ];

  function cx() {
    return Array.from(arguments).filter(Boolean).join(' ');
  }

  function Icon({ name }) {
    return h('i', { className: 'bi bi-' + name, 'aria-hidden': 'true' });
  }

  function Header({ activePage, onOpenMenu }) {
    return h(
      'header',
      { className: 'iara-header' },
      h(
        'div',
        { className: 'iara-header-inner' },
        h(
          'a',
          { className: 'iara-brand', href: '../index.html', 'aria-label': 'IARA Games - P\u00e1gina inicial' },
          h('img', { className: 'iara-brand-mark', src: '../img/logo.png', alt: '' }),
          h(
            'span',
            null,
            h('span', { className: 'iara-brand-title' }, 'IARA GAMES'),
            h('span', { className: 'iara-brand-subtitle' }, 'Arcade brasileiro')
          )
        ),
        h(
          'form',
          {
            className: 'iara-search',
            role: 'search',
            onSubmit: function (event) {
              event.preventDefault();
            }
          },
          h(Icon, { name: 'search' }),
          h('input', {
            type: 'search',
            placeholder: 'Buscar no portal IARA...',
            'aria-label': 'Buscar no portal IARA'
          })
        ),
        h(
          'div',
          { className: 'iara-header-actions' },
          h(
            'button',
            {
              className: 'iara-icon-btn',
              type: 'button',
              title: 'Abrir menu',
              'aria-label': 'Abrir menu',
              onClick: onOpenMenu
            },
            h(Icon, { name: 'list' })
          ),
          h(
            'div',
            { className: 'iara-chip-row', 'aria-label': 'Links r\u00e1pidos' },
            navItems.slice(0, 3).map(function (item) {
              return h(
                'a',
                {
                  key: item.key,
                  className: cx('iara-chip', activePage === item.key && 'is-active'),
                  href: item.href
                },
                h(Icon, { name: item.icon }),
                h('span', null, item.label)
              );
            })
          ),
          h(
            'select',
            { className: 'iara-language', 'aria-label': 'Selecionar idioma', defaultValue: 'pt-BR' },
            h('option', { value: 'pt-BR' }, 'PT-BR'),
            h('option', { value: 'en' }, 'EN'),
            h('option', { value: 'es' }, 'ES')
          ),
          h(
            'a',
            { className: cx('iara-action', activePage === 'login' && 'is-primary'), href: 'login.html' },
            h(Icon, { name: 'box-arrow-in-right' }),
            h('span', null, 'Entrar')
          ),
          h(
            'a',
            { className: cx('iara-action', activePage === 'cadastro' && 'is-primary'), href: 'cadastro.html' },
            h(Icon, { name: 'person-plus-fill' }),
            h('span', null, 'Criar conta')
          )
        )
      )
    );
  }

  function Sidebar({ activePage, isOpen, onCloseMenu }) {
    return h(
      React.Fragment,
      null,
      h('button', {
        className: cx('iara-sidebar-backdrop', isOpen && 'is-visible'),
        type: 'button',
        'aria-label': 'Fechar menu',
        onClick: onCloseMenu
      }),
      h(
        'aside',
        { className: cx('iara-sidebar', isOpen && 'is-open'), 'aria-label': 'Navega\u00e7\u00e3o lateral' },
        h(
          'div',
          { className: 'iara-sidebar-heading' },
          h('strong', null, 'Navega\u00e7\u00e3o'),
          h(
            'button',
            {
              className: 'iara-icon-btn iara-sidebar-close',
              type: 'button',
              title: 'Fechar menu',
              'aria-label': 'Fechar menu',
              onClick: onCloseMenu
            },
            h(Icon, { name: 'x-lg' })
          )
        ),
        h(
          'nav',
          { className: 'iara-nav-group', 'aria-label': 'Menu principal' },
          navItems.map(function (item) {
            return h(
              'a',
              {
                key: item.key,
                className: cx('iara-side-link', activePage === item.key && 'is-active'),
                href: item.href,
                'aria-current': activePage === item.key ? 'page' : undefined
              },
              h(Icon, { name: item.icon }),
              h('span', null, item.label)
            );
          })
        ),
        h('p', { className: 'iara-nav-eyebrow' }, 'Categorias'),
        h(
          'nav',
          { className: 'iara-nav-group', 'aria-label': 'Categorias' },
          categoryItems.map(function (item) {
            return h(
              'a',
              { key: item.label, className: 'iara-side-link', href: 'loja.html' },
              h(Icon, { name: item.icon }),
              h('span', null, item.label)
            );
          })
        ),
        h(
          'div',
          { className: 'iara-sidebar-footer' },
          h(
            'a',
            { className: 'iara-support-link', href: 'suporte.html' },
            h(Icon, { name: 'envelope-fill' }),
            h('span', null, 'Central de suporte')
          )
        )
      )
    );
  }

  function PageHero({ eyebrow, title, description, icon, image }) {
    return h(
      'section',
      { className: 'iara-hero is-compact', 'aria-label': title },
      h('img', { className: 'iara-hero-media', src: image || '../img/capa da aba inicial.png', alt: '' }),
      h(
        'div',
        { className: 'iara-hero-copy' },
        h('span', { className: 'iara-overline' }, h(Icon, { name: icon || 'joystick' }), eyebrow),
        h('h1', { className: 'iara-title' }, title),
        h('p', null, description)
      )
    );
  }

  function SectionHeader({ title, description, aside }) {
    return h(
      'div',
      { className: 'iara-section-header' },
      h('div', null, h('h2', null, title), description ? h('p', null, description) : null),
      aside || null
    );
  }

  function Footer() {
    return h('footer', { className: 'iara-footer' }, h('p', null, '\u00a9 2026 IARA GAMES - A maior cole\u00e7\u00e3o de jogos brasileiros estilo arcade.'));
  }

  function Shell({ activePage, children }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return h(
      'div',
      { className: 'iara-app' },
      h(Header, {
        activePage: activePage,
        onOpenMenu: function () {
          setIsMenuOpen(true);
        }
      }),
      h(
        'div',
        { className: 'iara-page-grid' },
        h(Sidebar, {
          activePage: activePage,
          isOpen: isMenuOpen,
          onCloseMenu: function () {
            setIsMenuOpen(false);
          }
        }),
        h('main', { className: 'iara-content', id: 'conteudo' }, children, h(Footer, null))
      )
    );
  }

  function render(element) {
    const root = ReactDOM.createRoot(document.getElementById('root'));
    if (ReactDOM.flushSync) {
      ReactDOM.flushSync(function () {
        root.render(element);
      });
      return;
    }
    root.render(element);
  }

  window.IaraUI = {
    h: h,
    cx: cx,
    Icon: Icon,
    Shell: Shell,
    PageHero: PageHero,
    SectionHeader: SectionHeader,
    render: render
  };
})();
