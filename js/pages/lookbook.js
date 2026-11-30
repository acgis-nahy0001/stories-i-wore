// Lookbook: every photo of every piece, as an editorial grid.
// New photoshoot pictures show up here automatically when they're added
// to an item in the admin.
import '../cart.js';
import { getProducts } from '../api.js';
import { el, sortedPhotos, formatPrice, showMessage } from '../render.js';

const grid = document.querySelector('#lookbook');
const originsBox = document.querySelector('#origins');
const messages = document.querySelector('#messages');
const COUNTRIES = ['Bangladesh', 'Nepal', 'Thailand', 'Canada'];

let looks = [];
let current = '';

function tile({ product, url, index }) {
  return el('a', { className: 'look', attrs: { href: `item.html?id=${product.id}` } }, [
    el('img', { attrs: { src: url, alt: `${product.title}, photo ${index + 1}`, loading: 'lazy' } }),
    el('span', { className: 'look-tag' }, [
      el('span', { text: product.title }),
      el('span', { text: product.status === 'reserved' ? 'Reserved' : `${formatPrice(product.price)} · Shop this piece →` }),
    ]),
  ]);
}

function render() {
  const shown = looks.filter((l) => !current || (l.product.origin || '').includes(current));
  grid.replaceChildren(...(shown.length ? shown.map(tile) : [el('p', { className: 'empty-state', text: 'No looks from here yet.' })]));
  originsBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === current)));
}

function chips() {
  const present = COUNTRIES.filter((c) => looks.some((l) => (l.product.origin || '').includes(c)));
  originsBox.replaceChildren(...['', ...present].map((value) => {
    const b = el('button', { className: 'chip-button', text: value || 'All', attrs: { type: 'button', 'data-value': value } });
    b.addEventListener('click', () => { current = value; render(); });
    return b;
  }));
}

try {
  const products = await getProducts({ forShop: true });
  // Mix the photos so each piece's first shot comes before anyone's second
  const rounds = [];
  products.forEach((product) => sortedPhotos(product).forEach((p, index) => {
    (rounds[index] ||= []).push({ product, url: p.photo_url, index });
  }));
  looks = rounds.flat();
  chips();
  render();
} catch (error) {
  console.error(error);
  grid.replaceChildren();
  showMessage(messages, "We couldn't load the lookbook. Please refresh the page.", 'error');
}
