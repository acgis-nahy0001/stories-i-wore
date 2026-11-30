// =====================================================================
// Shopping cart (UC-C4, UC-C5). The cart lives only in this browser
// (localStorage) as a list of item ids, e.g. [12, 7]. Nothing is sent to
// the database until the customer clicks "Place order".
//
// SECURITY: a visitor can edit localStorage, so the cart is never trusted.
// It only says WHICH pieces to look up: prices and statuses always come
// from the database, and Row Level Security checks availability again
// when the order is placed.
// =====================================================================
const KEY = 'siw-cart';
export const MAX_ITEMS = 10;

export function getCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const ids = raw.filter((id) => Number.isInteger(id) && id > 0);
    return [...new Set(ids)].slice(0, MAX_ITEMS);
  } catch {
    return []; // broken value: start with an empty cart instead of crashing
  }
}

function setCart(ids) {
  localStorage.setItem(KEY, JSON.stringify(ids));
  updateCartCount();
}

export function inCart(id) {
  return getCart().includes(id);
}

// Returns 'added', 'already' or 'full'
export function addToCart(id) {
  const ids = getCart();
  if (ids.includes(id)) return 'already';   // every piece is one of a kind: quantity is always 1
  if (ids.length >= MAX_ITEMS) return 'full';
  setCart([...ids, id]);
  return 'added';
}

export function removeFromCart(id) {
  setCart(getCart().filter((x) => x !== id));
}

export function clearCart() {
  setCart([]);
}

// Updates every "Cart (2)" counter on the page
export function updateCartCount() {
  const count = getCart().length;
  document.querySelectorAll('[data-cart-count]').forEach((node) => { node.textContent = String(count); });
  document.querySelectorAll('.cart-link').forEach((link) => {
    link.setAttribute('aria-label', `Cart, ${count} ${count === 1 ? 'item' : 'items'}`);
  });
}

// Keep two open tabs in step
window.addEventListener('storage', (event) => { if (event.key === KEY) updateCartCount(); });
updateCartCount();
