// Admin orders (UC-A5): status tabs, order list, order detail, and the
// status buttons. Changing an order also changes its pieces:
//   Confirmed -> pieces Reserved, Completed -> Sold, Cancelled -> Available
// The database function set_order_status() does both in one transaction
// and refuses any other change (sql/iteration2.sql).
import { requireAdmin } from '../auth-guard.js';
import { getOrders, setOrderStatus } from '../api.js';
import {
  el, photo, formatPrice, showMessage, orderChip, shortOrderNumber, orderTotal, formatWhen, statusChip,
  ORDER_STATUS_LABEL,
} from '../render.js';

await requireAdmin();

const tabsBox = document.querySelector('#tabs');
const listBox = document.querySelector('#order-list');
const detailBox = document.querySelector('#order-detail');
const messages = document.querySelector('#messages');
const totalLabel = document.querySelector('#order-total');

const TABS = ['new', 'confirmed', 'completed', 'cancelled', 'all'];
const params = new URLSearchParams(window.location.search);
let tab = TABS.includes(params.get('status')) ? params.get('status') : 'new';
let selectedId = params.get('id');
let orders = [];

const ACTIONS = {
  new: [
    { to: 'confirmed', label: 'Confirm order', kind: 'btn', help: 'Pieces become Reserved on the Shop.' },
    { to: 'cancelled', label: 'Cancel order', kind: 'btn btn-danger', confirm: true },
  ],
  confirmed: [
    { to: 'completed', label: 'Mark completed', kind: 'btn', help: 'Pieces become Sold and leave the Shop.' },
    { to: 'cancelled', label: 'Cancel order', kind: 'btn btn-danger', confirm: true },
  ],
};
const DONE = {
  confirmed: (n) => `confirmed. ${n} ${n === 1 ? 'piece' : 'pieces'} now Reserved.`,
  completed: (n) => `completed. ${n} ${n === 1 ? 'piece' : 'pieces'} now Sold.`,
  cancelled: (n) => (n ? `cancelled. ${n} ${n === 1 ? 'piece is' : 'pieces are'} back on the Shop.` : 'cancelled.'),
};

function remember() {
  const url = new URL(window.location.href);
  url.searchParams.set('status', tab);
  if (selectedId) url.searchParams.set('id', selectedId); else url.searchParams.delete('id');
  history.replaceState(null, '', url);
}

function inTab(order) {
  return tab === 'all' || order.status === tab;
}

// ---------------------------------------------------------------------
// Tabs and list
// ---------------------------------------------------------------------
function renderTabs() {
  tabsBox.replaceChildren(...TABS.map((name) => {
    const count = name === 'all' ? orders.length : orders.filter((o) => o.status === name).length;
    const button = el('button', {
      className: 'tab', attrs: { type: 'button', 'aria-pressed': String(name === tab) },
    }, [
      el('span', { text: name === 'all' ? 'All' : ORDER_STATUS_LABEL[name] }),
      count ? el('b', { className: name === 'new' ? 'hot' : '', text: count }) : null,
    ]);
    button.addEventListener('click', () => {
      tab = name;
      const first = orders.find(inTab);
      selectedId = first ? first.id : null;
      render();
    });
    return button;
  }));
}

function renderList() {
  const shown = orders.filter(inTab);
  if (shown.length === 0) {
    listBox.replaceChildren(el('p', { className: 'empty-list', text: tab === 'new' ? 'No new orders. You\'re all caught up.' : 'No orders here.' }));
    return;
  }
  listBox.replaceChildren(...shown.map((order) => {
    const pieces = order.order_items.length;
    const row = el('button', {
      className: 'order-row', attrs: { type: 'button', 'aria-pressed': String(order.id === selectedId) },
    }, [
      el('span', { className: 'top' }, [el('span', { className: 'mono', text: shortOrderNumber(order.id) }), orderChip(order.status)]),
      el('span', { text: `${order.customer_name} · ${pieces} ${pieces === 1 ? 'piece' : 'pieces'} · ${formatPrice(orderTotal(order))}` }),
      el('small', { text: `${formatWhen(order.created_at)} · ${order.pickup_or_delivery === 'delivery' ? 'Delivery' : 'Pickup'}` }),
      pieces === 0 ? el('small', { className: 'flag', text: 'No pieces: cancel this order' }) : null,
    ]);
    row.addEventListener('click', () => {
      selectedId = order.id;
      render();
      if (window.matchMedia('(max-width: 900px)').matches) detailBox.scrollIntoView({ behavior: 'smooth' });
    });
    return row;
  }));
}

// ---------------------------------------------------------------------
// Detail
// ---------------------------------------------------------------------
function detailItem(label, value, wide = false) {
  return el('div', { className: wide ? 'wide' : '' }, [el('dt', { text: label }), el('dd', {}, [].concat(value))]);
}

function statusArea(order) {
  const box = el('div', { className: 'status-bar' });
  const actions = ACTIONS[order.status];
  if (!actions) {
    box.append(el('p', { className: 'final', text: `This order is ${ORDER_STATUS_LABEL[order.status].toLowerCase()}. Completed and cancelled orders are final.` }));
    return box;
  }

  const showButtons = () => {
    box.replaceChildren(...actions.map((action) => {
      const button = el('button', { className: action.kind, text: action.label, attrs: { type: 'button' } });
      button.addEventListener('click', () => (action.confirm ? askFirst(action) : change(action.to, button)));
      return button;
    }), el('small', { text: 'Confirmed → pieces Reserved · Completed → pieces Sold · Cancelled → pieces back to Available' }));
  };

  const askFirst = (action) => {
    const yes = el('button', { className: 'btn btn-danger btn-small', text: 'Yes, cancel it', attrs: { type: 'button' } });
    const no = el('button', { className: 'btn btn-secondary btn-small', text: 'Keep it', attrs: { type: 'button' } });
    no.addEventListener('click', showButtons);
    yes.addEventListener('click', () => change(action.to, yes));
    box.replaceChildren(el('span', { className: 'confirm' }, [el('span', { text: 'Cancel this order? This can\'t be undone.' }), yes, no]));
    no.focus();
  };

  async function change(status, button) {
    box.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    button.textContent = 'Saving…';
    try {
      const changed = await setOrderStatus(order, status);
      showMessage(messages, `Order ${shortOrderNumber(order.id)} ${DONE[status](changed ?? 0)}`, 'ok');
      tab = status;            // follow the order to its new tab
      selectedId = order.id;
      await load();
    } catch (error) {
      console.error(error);
      const text = error.code === 'already_sold'
        ? 'One of these pieces is already reserved or sold in another order, so this order can\'t be confirmed. Contact the customer, then cancel it.'
        : error.code === 'bad_transition'
          ? 'That status change isn\'t allowed. Refresh to see the latest status.'
          : 'Status not saved. Try again.';
      showMessage(messages, text, 'error');
      showButtons();
    }
  }

  showButtons();
  return box;
}

function renderDetail() {
  const order = orders.find((o) => o.id === selectedId && inTab(o));
  if (!order) {
    detailBox.replaceChildren(el('p', { className: 'empty-list', text: 'Select an order to see its details.' }));
    return;
  }

  const number = shortOrderNumber(order.id);
  const mail = `mailto:${order.email}?subject=${encodeURIComponent(`Your Stories I Wore order ${number}`)}`;

  const lines = order.order_items.map((line) => {
    const p = line.products;
    const photos = [...(p?.product_photos || [])].sort((a, b) => a.sort_order - b.sort_order);
    // A New order whose piece isn't Available anymore was beaten by another order
    const clash = order.status === 'new' && p && p.status !== 'available';
    return el('tr', {}, [
      el('td', {}, [el('div', { className: 'piece' }, [
        photos[0] ? el('img', { className: 'thumb', attrs: { src: photos[0].photo_url, alt: '' } }) : el('div', { className: 'thumb' }),
        el('div', {}, [el('strong', { text: p?.title || 'Deleted item' }), p?.origin ? el('small', { text: p.origin }) : null]),
      ])]),
      el('td', { text: p?.size || '' }),
      el('td', { text: formatPrice(line.price) }),
      el('td', {}, [p ? statusChip(p.status) : null, clash ? el('span', { className: 'flag', text: 'Already sold' }) : null]),
    ]);
  });

  detailBox.replaceChildren(
    el('div', { className: 'detail-head' }, [
      el('h2', {}, [el('span', { text: 'Order ' }), el('span', { className: 'mono', text: number })]),
      orderChip(order.status),
    ]),
    el('dl', { className: 'dl' }, [
      detailItem('Customer', order.customer_name),
      detailItem('Placed', formatWhen(order.created_at)),
      detailItem('Email', el('a', { text: order.email, attrs: { href: mail } })),
      detailItem('Phone', el('a', { text: order.phone, attrs: { href: `tel:${order.phone.replace(/[^\d+]/g, '')}` } })),
      detailItem('Pickup or delivery', order.pickup_or_delivery === 'delivery' ? 'Delivery' : 'Pickup'),
      order.address ? detailItem('Address', order.address) : null,
      order.note ? detailItem('Note from customer', order.note, true) : null,
    ]),
    el('div', { className: 'table-wrap' }, [
      el('table', { className: 'lines' }, [
        el('thead', {}, [el('tr', {}, ['Piece', 'Size', 'Price at order', 'Piece status'].map((t) => el('th', { text: t })))]),
        el('tbody', {}, lines),
        el('tfoot', {}, [el('tr', {}, [el('td', { text: 'Total', attrs: { colspan: 2 } }), el('td', { text: formatPrice(orderTotal(order)) }), el('td')])]),
      ]),
    ]),
    el('div', { className: 'contact' }, [
      el('a', { className: 'btn btn-secondary btn-small', text: 'Email customer', attrs: { href: mail } }),
      el('span', { text: 'Payment and hand-off are arranged with the customer directly (e-Transfer or cash).' }),
    ]),
    statusArea(order),
  );
}

function render() {
  remember();
  renderTabs();
  renderList();
  renderDetail();
}

async function load() {
  orders = await getOrders();
  totalLabel.textContent = `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`;
  if (!selectedId || !orders.some((o) => o.id === selectedId && inTab(o))) {
    selectedId = orders.find(inTab)?.id || null;
  }
  render();
  // Refresh the sidebar badge
  const link = document.querySelector('[data-orders-link]');
  const fresh = orders.filter((o) => o.status === 'new').length;
  link?.querySelector('.badge')?.remove();
  if (link && fresh) link.append(el('span', { className: 'badge', text: fresh }));
}

try {
  await load();
} catch (error) {
  console.error(error);
  listBox.replaceChildren();
  showMessage(messages, "Couldn't load orders. Refresh the page.", 'error');
}
