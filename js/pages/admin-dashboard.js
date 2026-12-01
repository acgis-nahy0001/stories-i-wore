// Admin dashboard: counts by status, new orders, sales, latest orders and
// recently listed pieces
import { requireAdmin } from '../auth-guard.js';
import { countProducts, getOrders, getProducts } from '../api.js';
import {
  el, photo, mainPhotoUrl, showMessage, formatPrice, orderChip, shortOrderNumber, orderTotal, formatWhen,
} from '../render.js';

await requireAdmin();

const messages = document.querySelector('#messages');
const recent = document.querySelector('#recent');
const set = (id, value) => { document.querySelector(id).textContent = value; };

function insights(orders) {
  const completed = orders.filter((o) => o.status === 'completed');
  const open = orders.filter((o) => o.status === 'new' || o.status === 'confirmed');
  const sales = completed.reduce((sum, o) => sum + orderTotal(o), 0);
  set('#sales-total', formatPrice(sales));
  set('#sales-count', completed.length);
  set('#sales-average', completed.length ? formatPrice(sales / completed.length) : '–');
  set('#sales-open', formatPrice(open.reduce((sum, o) => sum + orderTotal(o), 0)));

  // Which countries' pieces are selling (completed + confirmed orders)
  const counts = {};
  orders.filter((o) => o.status === 'completed' || o.status === 'confirmed').forEach((o) =>
    o.order_items.forEach((line) => {
      const country = (line.products?.origin || 'Unknown').split(',').pop().trim();
      counts[country] = (counts[country] || 0) + 1;
    }));
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map(([, n]) => n));
  const box = document.querySelector('#origin-bars');
  box.replaceChildren(
    el('h3', { text: 'Sold or reserved, by where the piece is from' }),
    ...(rows.length ? rows.map(([country, n]) =>
      el('div', { className: 'bar-row' }, [
        el('span', { text: country }),
        el('span', { className: 'bar' }, [el('span', { attrs: { style: `width:${(n / max) * 100}%` } })]),
        el('strong', { text: n }),
      ])) : [el('p', { className: 'hint-box', text: 'No sales yet. They will show here.' })]),
  );
}

function latestOrders(orders) {
  const body = document.querySelector('#latest-orders');
  if (orders.length === 0) {
    body.replaceChildren(el('tr', {}, [el('td', { text: 'No orders yet.', attrs: { colspan: 6 } })]));
    return;
  }
  body.replaceChildren(...orders.slice(0, 5).map((o) =>
    el('tr', {}, [
      el('td', {}, [el('a', { className: 'mono', text: shortOrderNumber(o.id), attrs: { href: `orders.html?status=${o.status}&id=${o.id}` } })]),
      el('td', { text: o.customer_name }),
      el('td', { text: o.order_items.length }),
      el('td', { text: formatPrice(orderTotal(o)) }),
      el('td', {}, [orderChip(o.status)]),
      el('td', { text: formatWhen(o.created_at) }),
    ])));
}

try {
  const [available, reserved, sold, orders, latest] = await Promise.all([
    countProducts('available'),
    countProducts('reserved'),
    countProducts('sold'),
    getOrders(),
    getProducts({ limit: 6 }),
  ]);

  set('#count-available', available);
  set('#count-reserved', reserved);
  set('#count-sold', sold);
  const fresh = orders.filter((o) => o.status === 'new').length;
  set('#count-orders', fresh);
  document.querySelector('#orders-card').classList.toggle('hot', fresh > 0);
  insights(orders);
  latestOrders(orders);

  if (latest.length === 0) {
    recent.replaceChildren(
      el('p', { className: 'empty-state' }, [
        el('span', { text: 'No items yet.' }),
        el('a', { className: 'btn btn-small', text: 'Add your first item', attrs: { href: 'item-form.html' } }),
      ])
    );
  } else {
    recent.replaceChildren(
      ...latest.map((p) =>
        el('a', { attrs: { href: `item-form.html?id=${p.id}` } }, [photo(mainPhotoUrl(p), p.title), el('span', { text: p.title })])
      )
    );
  }
} catch (error) {
  console.error(error);
  showMessage(messages, "Couldn't load the dashboard. Refresh the page; if it keeps happening, check that your Supabase project isn't paused.", 'error');
}
