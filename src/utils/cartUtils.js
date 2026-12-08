export const CART_KEY = 'pulse-kr5-cart-v1';
export const PROMO_CODE = 'SPORT10';
export const MAX_QUANTITY = 99;

function withItems(cart, items) {
  return { items, promo: items.length ? cart.promo : '' };
}

export function normalizeCart(saved) {
  const rows = new Map();
  if (Array.isArray(saved?.items)) {
    for (const row of saved.items) {
      if (Number.isSafeInteger(row?.id) && row.id > 0 &&
          Number.isInteger(row.quantity) && row.quantity >= 1 && row.quantity <= MAX_QUANTITY &&
          !rows.has(row.id)) {
        rows.set(row.id, { id: row.id, quantity: row.quantity });
      }
    }
  }

  return withItems({ promo: saved?.promo === PROMO_CODE ? PROMO_CODE : '' }, [...rows.values()]);
}

export function changeQuantity(cart, id, delta) {
  const current = cart.items.find(row => row.id === id);
  const quantity = Math.min(MAX_QUANTITY, (current?.quantity ?? 0) + delta);

  if (quantity <= 0) return removeItem(cart, id);

  const items = current
    ? cart.items.map(row => row.id === id ? { id, quantity } : row)
    : [...cart.items, { id, quantity }];
  return withItems(cart, items);
}

export function removeItem(cart, id) {
  return withItems(cart, cart.items.filter(row => row.id !== id));
}

export function getTotals(cart, products) {
  const available = new Map(products.filter(product => product.isAvailable)
    .map(product => [product.id, product]));
  const lines = cart.items
    .filter(row => available.has(row.id))
    .map(row => ({ product: available.get(row.id), quantity: row.quantity }));
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const quantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const discount = cart.promo === PROMO_CODE ? Math.round(subtotal * 0.1) : 0;
  return { lines, subtotal, quantity, discount, total: subtotal - discount };
}

export function removeOrderedItems(cart, orderedItems) {
  const quantities = new Map(orderedItems.map(({ id, quantity }) => [id, quantity]));
  const items = cart.items
    .map(row => ({ id: row.id, quantity: row.quantity - (quantities.get(row.id) ?? 0) }))
    .filter(row => row.quantity > 0);
  return withItems(cart, items);
}
