// Cart page (UC-C5): pieces are loaded fresh, so prices and statuses are
// current. Anything no longer available is taken out with a message.
import { getCart, removeFromCart } from '../cart.js';
import { getProductsByIds } from '../api.js';
import { el, photo, mainPhotoUrl, formatPrice, showMessage } from '../render.js';

const box = document.querySelector('#cart');
const messages = document.querySelector('#messages');
let products = [];

function emptyState() {
  box.replaceChildren(
    el('div', { className: 'empty-state' }, [
      el('span', { text: 'Your cart is empty.' }),
      el('a', { className: 'btn btn-small', text: 'Shop now', attrs: { href: 'shop.html' } }),
    ])
  );
}

function line(product) {
  const remove = el('button', { className: 'link-button', text: 'Remove', attrs: { type: 'button', 'aria-label': `Remove ${product.title}` } });
  remove.addEventListener('click', () => {
    removeFromCart(product.id);
    products = products.filter((p) => p.id !== product.id);
    showMessage(messages, `${product.title} removed from your cart.`, 'info');
    render();
  });
  const href = `item.html?id=${product.id}`;
  return el('li', { className: 'cart-line' }, [
    el('a', { attrs: { href, tabindex: '-1', 'aria-hidden': 'true' } }, [photo(mainPhotoUrl(product), '', 'photo')]),
    el('div', { className: 'info' }, [
      el('a', { className: 'title', text: product.title, attrs: { href } }),
      el('small', { text: [`Size ${product.size}`, product.condition, product.origin].filter(Boolean).join(' · ') }),
    ]),
    el('span', { className: 'price', text: formatPrice(product.price) }),
    remove,
  ]);
}

function render() {
  if (products.length === 0) return emptyState();
  const subtotal = products.reduce((sum, p) => sum + Number(p.price), 0);
  const count = `${products.length} ${products.length === 1 ? 'piece' : 'pieces'}`;

  box.replaceChildren(
    el('div', { className: 'cart-layout' }, [
      el('div', { className: 'cart-lines' }, [
        el('ul', { className: 'plain' }, products.map(line)),
        el('a', { className: 'back', text: '← Continue shopping', attrs: { href: 'shop.html' } }),
      ]),
      el('aside', { className: 'summary', attrs: { 'aria-label': 'Summary' } }, [
        el('h2', { text: 'Summary' }),
        el('div', { className: 'row' }, [el('span', { text: count }), el('span', { text: formatPrice(subtotal) })]),
        el('div', { className: 'row' }, [el('span', { text: 'Pickup or delivery' }), el('span', { text: 'Chosen next' })]),
        el('div', { className: 'row total' }, [el('span', { text: 'Subtotal' }), el('span', { text: formatPrice(subtotal) })]),
        el('a', { className: 'btn', text: 'Checkout', attrs: { href: 'checkout.html' } }),
        el('small', { text: 'No payment online. You pay when we confirm your order.' }),
      ]),
    ])
  );
}

const ids = getCart();
if (ids.length === 0) {
  emptyState();
} else {
  try {
    const found = await getProductsByIds(ids);
    // Keep the order they were added in; drop anything sold or reserved since
    products = ids.map((id) => found.find((p) => p.id === id)).filter((p) => p && p.status === 'available');
    const gone = ids.filter((id) => !products.some((p) => p.id === id));
    gone.forEach(removeFromCart);
    if (gone.length) {
      showMessage(messages, gone.length === 1
        ? 'One piece in your cart was just claimed by someone else, so we took it out.'
        : `${gone.length} pieces in your cart were just claimed by someone else, so we took them out.`, 'info');
    }
    render();
  } catch (error) {
    console.error(error);
    box.replaceChildren();
    showMessage(messages, "We couldn't load your cart. Please refresh the page.", 'error');
  }
}
