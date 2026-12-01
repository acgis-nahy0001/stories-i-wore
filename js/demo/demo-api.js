// =====================================================================
// OFFLINE DEMO data layer. Exports exactly the same functions as
// js/api-live.js, but keeps the data in this browser (localStorage), so
// the whole site works with no internet (Project Showcase backup).
//
// It also copies the database's security rules, so the demo behaves like
// the real thing: prices come from the product (never the browser),
// unavailable pieces can't be ordered, order status only moves forward,
// and a category that still has items can't be deleted.
// =====================================================================
import { buildSeed, SEED_VERSION } from './seed.js';
import { DEMO_ADMIN } from '../config.js';

export const MODE = 'demo';

const DB_KEY = 'siw-demo-db';
const SESSION_KEY = 'siw-demo-session';

// Site root, worked out from this file's own address (js/demo/ -> ../../)
const SITE_ROOT = new URL('../../', import.meta.url).href;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(DB_KEY));
    if (saved && saved.version === SEED_VERSION) return saved; // older versions are replaced
  } catch { /* broken data: start again below */ }
  const fresh = buildSeed();
  save(fresh);
  return fresh;
}

function save(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (error) {
    throw new Error('The demo is out of browser storage. Use "Reset demo data" in the admin.');
  }
}

// Same error style as Supabase, so pages handle both the same way
function fail(message, code) {
  const err = new Error(message);
  err.code = code;
  return err;
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 120)); // feels like a real request
const copy = (value) => JSON.parse(JSON.stringify(value));
const photoUrl = (url) => (url.startsWith('demo-photos/') ? SITE_ROOT + url : url);

// Shape a product like the Supabase query: with categories { name } and product_photos [...]
function shapeProduct(db, p) {
  const category = db.categories.find((c) => c.id === p.category_id);
  return {
    ...copy(p),
    categories: category ? { name: category.name } : null,
    product_photos: db.product_photos
      .filter((ph) => ph.product_id === p.id)
      .map((ph) => ({ id: ph.id, photo_url: photoUrl(ph.photo_url), sort_order: ph.sort_order })),
  };
}

const newestFirst = (a, b) => b.created_at.localeCompare(a.created_at);

// ---------------------------------------------------------------------
// Session (admin)
// ---------------------------------------------------------------------
export async function getSession() {
  return localStorage.getItem(SESSION_KEY) ? { user: { email: DEMO_ADMIN.email } } : null;
}

export function onSignedOut(callback) {
  window.addEventListener('storage', (event) => {
    if (event.key === SESSION_KEY && !event.newValue) callback();
  });
}

export async function signIn(email, password) {
  await wait();
  if (email.toLowerCase() !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) {
    throw new Error('Invalid login credentials');
  }
  localStorage.setItem(SESSION_KEY, 'demo');
}

export async function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

// ---------------------------------------------------------------------
// Customer + admin reads
// ---------------------------------------------------------------------
export async function getCategories() {
  const db = load();
  return copy(db.categories).sort((a, b) => a.name.localeCompare(b.name)).map(({ id, name }) => ({ id, name }));
}

export async function getProducts({ forShop = false, categoryId = null, limit = null } = {}) {
  await wait();
  const db = load();
  let list = db.products.filter((p) =>
    (!forShop || p.status !== 'sold') && (!categoryId || p.category_id === categoryId));
  list = list.sort(newestFirst);
  if (limit) list = list.slice(0, limit);
  return list.map((p) => shapeProduct(db, p));
}

export async function getProduct(id, { forShop = false } = {}) {
  const db = load();
  const p = db.products.find((x) => x.id === id && (!forShop || x.status !== 'sold'));
  return p ? shapeProduct(db, p) : null;
}

export async function getProductsByIds(ids) {
  await wait();
  const db = load();
  return db.products.filter((p) => ids.includes(p.id) && p.status !== 'sold').map((p) => shapeProduct(db, p));
}

// ---------------------------------------------------------------------
// Checkout: same rules as the database (RLS + price trigger)
// ---------------------------------------------------------------------
export async function placeOrder(orderId, details, productIds) {
  await wait();
  const db = load();
  if (db.orders.some((o) => o.id === orderId)) throw fail('duplicate key value', '23505');

  const created_at = new Date().toISOString();
  db.orders.push({
    id: orderId,
    customer_name: details.customer_name,
    email: details.email,
    phone: details.phone,
    pickup_or_delivery: details.pickup_or_delivery,
    address: details.address || null,
    note: details.note || null,
    status: 'new',
    created_at,
  });

  // "RLS": every line must point at a piece that is still available
  const products = productIds.map((id) => db.products.find((p) => p.id === id));
  if (products.some((p) => !p || p.status !== 'available')) {
    save(db); // like the real database: the order row exists, its lines were refused
    throw fail('new row violates row-level security policy for table "order_items"', 'not_available');
  }
  // "Trigger": the price is copied from the product, never taken from the browser
  for (const p of products) {
    db.order_items.push({ id: db.next.orderItem++, order_id: orderId, product_id: p.id, price: p.price, created_at });
  }
  save(db);
}

// ---------------------------------------------------------------------
// Admin: dashboard numbers
// ---------------------------------------------------------------------
export async function countProducts(status) {
  return load().products.filter((p) => p.status === status).length;
}

export async function countNewOrders() {
  return load().orders.filter((o) => o.status === 'new').length;
}

// ---------------------------------------------------------------------
// Admin: orders
// ---------------------------------------------------------------------
export async function getOrders() {
  await wait();
  const db = load();
  return copy(db.orders).sort(newestFirst).map((o) => ({
    ...o,
    order_items: db.order_items.filter((line) => line.order_id === o.id).map((line) => {
      const p = db.products.find((x) => x.id === line.product_id);
      return {
        id: line.id, price: line.price, product_id: line.product_id,
        products: p ? {
          id: p.id, title: p.title, size: p.size, status: p.status, origin: p.origin,
          product_photos: shapeProduct(db, p).product_photos,
        } : null,
      };
    }),
  }));
}

// Same rules as set_order_status() in sql/iteration2.sql
export async function setOrderStatus(order, status) {
  await wait();
  const db = load();
  const row = db.orders.find((o) => o.id === order.id);
  if (!row) throw fail('order_not_found', 'P0001');

  const allowed = { new: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled'] };
  if (!(allowed[row.status] || []).includes(status)) throw fail(`bad_transition ${row.status} -> ${status}`, 'bad_transition');

  const lines = db.order_items.filter((l) => l.order_id === row.id);
  const items = lines.map((l) => db.products.find((p) => p.id === l.product_id)).filter(Boolean);
  if (status === 'confirmed' && items.some((p) => p.status !== 'available')) throw fail('already_sold', 'already_sold');

  const previous = row.status;
  row.status = status;
  let changed = 0;
  if (!(status === 'cancelled' && previous === 'new')) {
    const itemStatus = { confirmed: 'reserved', completed: 'sold', cancelled: 'available' }[status];
    for (const p of items) {
      if (status === 'cancelled' && p.status === 'sold') continue;
      p.status = itemStatus;
      changed += 1;
    }
  }
  save(db);
  return changed;
}

// ---------------------------------------------------------------------
// Admin: categories (same rules as the database constraints)
// ---------------------------------------------------------------------
export async function getCategoriesWithCounts() {
  await wait();
  const db = load();
  return copy(db.categories).sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({
    id: c.id, name: c.name, count: db.products.filter((p) => p.category_id === c.id).length,
  }));
}

function checkName(db, name, exceptId = null) {
  if (!name || name.length > 40) throw fail('categories_name_check', '23514');
  if (db.categories.some((c) => c.id !== exceptId && c.name.toLowerCase() === name.toLowerCase())) {
    throw fail('duplicate key value violates unique constraint "categories_name_key"', 'duplicate');
  }
}

export async function addCategory(name) {
  await wait();
  const db = load();
  checkName(db, name);
  db.categories.push({ id: db.next.category++, name, created_at: new Date().toISOString() });
  save(db);
}

export async function renameCategory(id, name) {
  await wait();
  const db = load();
  checkName(db, name, id);
  const c = db.categories.find((x) => x.id === id);
  if (c) c.name = name;
  save(db);
}

export async function deleteCategory(id) {
  await wait();
  const db = load();
  if (db.products.some((p) => p.category_id === id)) {
    throw fail('update or delete on table "categories" violates foreign key constraint', 'in_use');
  }
  db.categories = db.categories.filter((c) => c.id !== id);
  save(db);
}

// ---------------------------------------------------------------------
// Admin: items
// ---------------------------------------------------------------------
export async function createProduct(values) {
  await wait();
  const db = load();
  const id = db.next.product++;
  db.products.push({ id, ...values, created_at: new Date().toISOString() });
  save(db);
  return { id };
}

export async function updateProduct(id, values) {
  await wait();
  const db = load();
  const p = db.products.find((x) => x.id === id);
  if (p) Object.assign(p, values);
  save(db);
}

export async function setProductStatus(id, status) {
  await updateProduct(id, { status });
}

export async function deleteProduct(product) {
  await wait();
  const db = load();
  if (db.order_items.some((l) => l.product_id === product.id)) {
    throw new Error('This item is part of an order, so it cannot be deleted. Mark it Sold instead.');
  }
  db.products = db.products.filter((p) => p.id !== product.id);
  db.product_photos = db.product_photos.filter((ph) => ph.product_id !== product.id);
  save(db);
}

// ---------------------------------------------------------------------
// Admin: photos. Uploaded photos are shrunk and kept in the browser.
// ---------------------------------------------------------------------
function shrink(file, maxSide = 900) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`${file.name} could not be read.`)); };
    img.src = url;
  });
}

export async function addPhoto(productId, file, sortOrder) {
  const dataUrl = await shrink(file);
  const db = load();
  db.product_photos.push({ id: db.next.photo++, product_id: productId, photo_url: dataUrl, sort_order: sortOrder });
  save(db);
}

export async function removePhoto(photo) {
  const db = load();
  db.product_photos = db.product_photos.filter((ph) => ph.id !== photo.id);
  save(db);
}

export async function reorderPhotos(productId, photoIds) {
  await wait();
  const db = load();
  photoIds.forEach((id, i) => {
    const ph = db.product_photos.find((x) => x.id === id && x.product_id === productId);
    if (ph) ph.sort_order = i + 1;
  });
  save(db);
}

// ---------------------------------------------------------------------
// Demo only: put the sample data back (used before each judge visit)
// ---------------------------------------------------------------------
export async function resetDemoData() {
  save(buildSeed());
  localStorage.removeItem('siw-cart');
}
