// Order confirmation (UC-C6). Loads NO data: the short order number comes
// from the address, so changing the address can't reveal anyone's order.
import '../cart.js';
import '../api.js';
import { el } from '../render.js';

const raw = new URLSearchParams(window.location.search).get('order') || '';
const box = document.querySelector('#order-number');

if (/^[A-F0-9]{8}$/.test(raw)) {
  box.replaceChildren(
    el('span', { className: 'label', text: 'Your order number' }),
    el('span', { className: 'order-no', text: `#${raw}` }),
  );
}
