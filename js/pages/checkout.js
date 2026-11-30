// Checkout (UC-C6): contact details, pickup or delivery, place the order.
// Browser checks give friendly messages; the database checks are the ones
// that really protect the shop (RLS, constraints and the price trigger).
import { getCart, removeFromCart, clearCart } from '../cart.js';
import { getProductsByIds, placeOrder } from '../api.js';
import { el, photo, mainPhotoUrl, formatPrice, showMessage, clearMessage } from '../render.js';
import { validateOrder, NOTE_MAX } from '../validate.js';

const form = document.querySelector('#checkout-form');
const summary = document.querySelector('#summary');
const messages = document.querySelector('#messages');
const placeButton = document.querySelector('#place-order');
const addressField = document.querySelector('#address-field');
const noteCount = document.querySelector('#note-count');

let products = [];

// ---------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------
function renderSummary() {
  const total = products.reduce((sum, p) => sum + Number(p.price), 0);
  summary.replaceChildren(
    el('h2', { text: 'Order summary' }),
    el('ul', { className: 'plain mini-lines' }, products.map((p) =>
      el('li', { className: 'mini-line' }, [
        photo(mainPhotoUrl(p), '', 'photo'),
        el('span', {}, [el('span', { text: p.title }), el('small', { text: `Size ${p.size}` })]),
        el('strong', { text: formatPrice(p.price) }),
      ])
    )),
    el('div', { className: 'row total' }, [el('span', { text: 'Total' }), el('span', { text: formatPrice(total) })]),
    el('small', { text: 'Prices are checked again when you place the order.' }),
  );
}

async function loadCart() {
  const ids = getCart();
  if (ids.length === 0) {
    window.location.replace('cart.html');
    return false;
  }
  const found = await getProductsByIds(ids);
  products = ids.map((id) => found.find((p) => p.id === id)).filter((p) => p && p.status === 'available');
  const gone = ids.filter((id) => !products.some((p) => p.id === id));
  gone.forEach(removeFromCart);
  if (products.length === 0) {
    window.location.replace('cart.html');
    return false;
  }
  renderSummary();
  return gone.length;
}

// ---------------------------------------------------------------------
// Form helpers
// ---------------------------------------------------------------------
function readValues() {
  const data = new FormData(form);
  const text = (name) => String(data.get(name) || '').trim();
  return {
    customer_name: text('customer_name'),
    email: text('email'),
    phone: text('phone'),
    pickup_or_delivery: text('pickup_or_delivery'),
    address: text('address'),
    note: text('note'),
    website: text('website'),
  };
}

function clearErrors() {
  form.querySelectorAll('.has-error').forEach((f) => f.classList.remove('has-error'));
  form.querySelectorAll('.error').forEach((e) => e.remove());
}

function showErrors(errors) {
  for (const [name, message] of Object.entries(errors)) {
    const field = form.querySelector(`[data-field="${name}"]`);
    if (!field) continue;
    field.classList.add('has-error');
    const errorId = `${name}-error`;
    field.querySelectorAll('input, textarea').forEach((input) => input.setAttribute('aria-describedby', errorId));
    field.append(el('span', { className: 'error', text: message, attrs: { id: errorId } }));
  }
  const first = form.querySelector('.has-error input, .has-error textarea');
  if (first) first.focus();
}

function newOrderId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // Older browsers: build a version-4 uuid from secure random bytes
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

const shortNumber = (id) => id.slice(0, 8).toUpperCase();

function setBusy(busy) {
  placeButton.disabled = busy;
  placeButton.textContent = busy ? 'Placing order…' : 'Place order';
}

// Delivery shows the (required) address field
form.addEventListener('change', (event) => {
  if (event.target.name === 'pickup_or_delivery') {
    addressField.hidden = event.target.value !== 'delivery';
    form.querySelectorAll('.choice-card').forEach((card) => card.classList.toggle('on', card.querySelector('input').checked));
  }
});

form.elements.note.addEventListener('input', () => {
  noteCount.textContent = `${form.elements.note.value.length} / ${NOTE_MAX} characters`;
});

// ---------------------------------------------------------------------
// Place order
// ---------------------------------------------------------------------
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearErrors();
  clearMessage(messages);

  const values = readValues();
  const errors = validateOrder(values);
  if (Object.keys(errors).length) {
    showErrors(errors);
    showMessage(messages, 'Check the highlighted fields and try again.', 'error');
    return;
  }

  // Honeypot filled in: a bot. Look normal, send nothing.
  if (values.website) {
    window.location.replace(`confirmation.html?order=${shortNumber(newOrderId())}`);
    return;
  }

  setBusy(true);
  const orderId = newOrderId();
  try {
    await placeOrder(orderId, values, products.map((p) => p.id));
  } catch (error) {
    console.error(error);
    setBusy(false);
    if (error.code === 'not_available') {
      // Find out which piece went, take it out, and ask to try again
      const before = products.map((p) => p.title);
      await loadCart();
      const goneTitles = before.filter((t) => !products.some((p) => p.title === t));
      showMessage(messages,
        `${goneTitles.length ? goneTitles.join(', ') : 'One piece'} just sold to someone else, so we took it out of your order. Check the summary and place your order again.`,
        'error');
    } else {
      showMessage(messages, "Your order didn't go through. Please check your connection and try again. Nothing you typed was lost.", 'error');
    }
    messages.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  clearCart();
  window.location.replace(`confirmation.html?order=${shortNumber(orderId)}`);
});

// ---------------------------------------------------------------------
// Load
// ---------------------------------------------------------------------
try {
  const gone = await loadCart();
  if (gone) showMessage(messages, 'Some pieces were just claimed by someone else and were taken out of your order.', 'info');
} catch (error) {
  console.error(error);
  summary.replaceChildren();
  showMessage(messages, "We couldn't load your order. Please refresh the page.", 'error');
  setBusy(false);
  placeButton.disabled = true;
}
