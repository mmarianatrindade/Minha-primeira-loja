(function () {
  'use strict';

  const STORAGE_KEY = 'iara_cart_v1';

  function parsePrice(value) {
    const normalized = String(value || '')
      .replace(/[^\d,.-]/g, '')
      .replace(/\./g, '')
      .replace(',', '.');
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(Number(value) || 0);
  }

  function readItems() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const items = raw ? JSON.parse(raw) : [];
      return Array.isArray(items) ? items : [];
    } catch {
      return [];
    }
  }

  function notify(items) {
    window.dispatchEvent(new CustomEvent('iara-cart-change', { detail: { items: items } }));
  }

  function saveItems(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    notify(items);
    return items;
  }

  function normalizeProduct(product) {
    return {
      id: product.id,
      title: product.title,
      category: product.category,
      studio: product.studio,
      image: product.image,
      priceLabel: product.price,
      priceValue: parsePrice(product.price)
    };
  }

  function addItem(product, quantity) {
    const item = normalizeProduct(product);
    const amount = Math.max(1, Number(quantity) || 1);
    const items = readItems();
    const existing = items.find(function (cartItem) {
      return cartItem.id === item.id;
    });

    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + amount);
    } else {
      items.push(Object.assign({}, item, { quantity: amount }));
    }

    saveItems(items);
    return item;
  }

  function updateQuantity(id, quantity) {
    const amount = Math.max(1, Math.min(99, Number(quantity) || 1));
    const items = readItems().map(function (item) {
      if (item.id !== id) return item;
      return Object.assign({}, item, { quantity: amount });
    });
    return saveItems(items);
  }

  function removeItem(id) {
    return saveItems(readItems().filter(function (item) {
      return item.id !== id;
    }));
  }

  function clear() {
    return saveItems([]);
  }

  function getSummary(items) {
    const cartItems = items || readItems();
    const totalQuantity = cartItems.reduce(function (sum, item) {
      return sum + (Number(item.quantity) || 0);
    }, 0);
    const subtotal = cartItems.reduce(function (sum, item) {
      return sum + (Number(item.priceValue) || 0) * (Number(item.quantity) || 0);
    }, 0);

    return {
      totalQuantity: totalQuantity,
      subtotal: subtotal,
      subtotalLabel: formatCurrency(subtotal)
    };
  }

  window.IaraCart = {
    STORAGE_KEY: STORAGE_KEY,
    addItem: addItem,
    clear: clear,
    formatCurrency: formatCurrency,
    getItems: readItems,
    getSummary: getSummary,
    parsePrice: parsePrice,
    removeItem: removeItem,
    saveItems: saveItems,
    updateQuantity: updateQuantity
  };
})();
