// =====================================================================
// LIVE data layer: every Supabase call the site makes lives here.
// js/api.js decides whether pages use this file or the offline demo
// (js/demo/demo-api.js). Both files export exactly the same functions.
// Each function throws an Error if Supabase says no; pages catch it and
// show a friendly message.
// =====================================================================
import { supabase } from './supabase-client.js';
import { PHOTO_BUCKET } from './config.js';

export const MODE = 'live';

const PRODUCT_FIELDS =
  'id, title, size, measurements, condition, price, description, origin, status, created_at, ' +
  'category_id, categories ( name ), product_photos ( id, photo_url, sort_order )';

const ORDER_FIELDS =
  'id, customer_name, email, phone, pickup_or_delivery, address, note, status, created_at, ' +
  'order_items ( id, price, product_id, products ( id, title, size, status, origin, product_photos ( photo_url, sort_order ) ) )';

// Turn Supabase's error object into a normal JavaScript Error
function check({ data, error, count }) {
  if (error) {
    const err = new Error(error.message);
    err.code = error.code;
    throw err;
  }
  return count !== undefined && count !== null ? count : data;
}

// ---------------------------------------------------------------------
// Session (admin)
// ---------------------------------------------------------------------
export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function onSignedOut(callback) {
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') callback();
  });
}

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
}

export async function signOut() {
  await supabase.auth.signOut();
}

// ---------------------------------------------------------------------
// Customer + admin reads
// ---------------------------------------------------------------------
export async function getCategories() {
  return check(await supabase.from('categories').select('id, name').order('name'));
}

// forShop: true -> only items customers may see (even if the admin is
// signed in in the same browser). RLS also enforces this for visitors.
export async function getProducts({ forShop = false, categoryId = null, limit = null } = {}) {
  let query = supabase.from('products').select(PRODUCT_FIELDS).order('created_at', { ascending: false });
  if (forShop) query = query.in('status', ['available', 'reserved']);
  if (categoryId) query = query.eq('category_id', categoryId);
  if (limit) query = query.limit(limit);
  return check(await query);
}

export async function getProduct(id, { forShop = false } = {}) {
  let query = supabase.from('products').select(PRODUCT_FIELDS).eq('id', id);
  if (forShop) query = query.in('status', ['available', 'reserved']);
  return check(await query.maybeSingle());
}

// Cart: load the pieces in the cart, fresh, so prices and statuses are current.
// Sold pieces are hidden from visitors by RLS, so they simply don't come back.
export async function getProductsByIds(ids) {
  if (!ids.length) return [];
  return check(
    await supabase.from('products').select(PRODUCT_FIELDS).in('id', ids).in('status', ['available', 'reserved'])
  );
}

// ---------------------------------------------------------------------
// Checkout (customer, no sign-in)
// The browser never sends a price: the database trigger copies the real one.
// We never read the order back either: visitors have no read access.
// ---------------------------------------------------------------------
export async function placeOrder(orderId, details, productIds) {
  const order = await supabase.from('orders').insert({
    id: orderId,
    customer_name: details.customer_name,
    email: details.email,
    phone: details.phone,
    pickup_or_delivery: details.pickup_or_delivery,
    address: details.address || null,
    note: details.note || null,
    status: 'new',
  });
  check(order);

  const lines = await supabase
    .from('order_items')
    .insert(productIds.map((productId) => ({ order_id: orderId, product_id: productId })));
  if (lines.error) {
    const err = new Error(lines.error.message);
    // 42501 = Row Level Security said no: a piece is no longer available
    err.code = lines.error.code === '42501' ? 'not_available' : lines.error.code;
    throw err;
  }
}

// ---------------------------------------------------------------------
// Admin: dashboard numbers
// ---------------------------------------------------------------------
export async function countProducts(status) {
  return check(
    await supabase.from('products').select('id', { count: 'exact', head: true }).eq('status', status)
  );
}

export async function countNewOrders() {
  return check(
    await supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'new')
  );
}

// ---------------------------------------------------------------------
// Admin: orders (UC-A5)
// ---------------------------------------------------------------------
export async function getOrders() {
  return check(await supabase.from('orders').select(ORDER_FIELDS).order('created_at', { ascending: false }));
}

// Changes the order AND its pieces in one database transaction
// (sql/iteration2.sql). If that script hasn't been run yet, falls back to
// two separate updates so the feature still works.
export async function setOrderStatus(order, status) {
  const { data, error } = await supabase.rpc('set_order_status', { p_order: order.id, p_status: status });
  if (!error) return data;

  const missing = error.code === 'PGRST202' || /could not find the function/i.test(error.message);
  if (!missing) {
    const err = new Error(error.message);
    err.code = /already_sold/.test(error.message) ? 'already_sold'
      : /bad_transition/.test(error.message) ? 'bad_transition' : error.code;
    throw err;
  }

  // Fallback (same rules as the database function)
  const items = order.order_items.map((line) => line.products).filter(Boolean);
  if (status === 'confirmed' && items.some((p) => p.status !== 'available')) {
    const err = new Error('A piece in this order is already reserved or sold.');
    err.code = 'already_sold';
    throw err;
  }
  check(await supabase.from('orders').update({ status }).eq('id', order.id));
  const itemStatus = { confirmed: 'reserved', completed: 'sold', cancelled: 'available' }[status];
  if (status === 'cancelled' && order.status === 'new') return 0; // nothing was reserved
  const ids = items.filter((p) => !(status === 'cancelled' && p.status === 'sold')).map((p) => p.id);
  if (ids.length) check(await supabase.from('products').update({ status: itemStatus }).in('id', ids));
  return ids.length;
}

// ---------------------------------------------------------------------
// Admin: categories (UC-A7)
// ---------------------------------------------------------------------
export async function getCategoriesWithCounts() {
  const rows = check(await supabase.from('categories').select('id, name, products ( count )').order('name'));
  return rows.map((c) => ({ id: c.id, name: c.name, count: c.products?.[0]?.count ?? 0 }));
}

function categoryError(error) {
  const err = new Error(error.message);
  err.code = error.code === '23505' ? 'duplicate' : error.code === '23503' ? 'in_use' : error.code;
  return err;
}

export async function addCategory(name) {
  const { error } = await supabase.from('categories').insert({ name });
  if (error) throw categoryError(error);
}

export async function renameCategory(id, name) {
  const { error } = await supabase.from('categories').update({ name }).eq('id', id);
  if (error) throw categoryError(error);
}

export async function deleteCategory(id) {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw categoryError(error);
}

// ---------------------------------------------------------------------
// Admin: create, update, delete items
// ---------------------------------------------------------------------
export async function createProduct(values) {
  return check(await supabase.from('products').insert(values).select('id').single());
}

export async function updateProduct(id, values) {
  check(await supabase.from('products').update(values).eq('id', id));
}

export async function setProductStatus(id, status) {
  check(await supabase.from('products').update({ status }).eq('id', id));
}

export async function deleteProduct(product) {
  // Remove the photo files first, then the row (photo rows go with it: on delete cascade)
  const paths = (product.product_photos || []).map((p) => storagePath(p.photo_url)).filter(Boolean);
  const { error } = await supabase.from('products').delete().eq('id', product.id);
  if (error) {
    // 23503 = "foreign key violation": the item is part of an order
    if (error.code === '23503') {
      throw new Error('This item is part of an order, so it cannot be deleted. Mark it Sold instead.');
    }
    throw new Error(error.message);
  }
  if (paths.length) await supabase.storage.from(PHOTO_BUCKET).remove(paths);
}

// ---------------------------------------------------------------------
// Admin: photos
// ---------------------------------------------------------------------
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

// Uploads one file and records it. We never use the original file name
// in the storage path: it could contain spaces or odd characters.
export async function addPhoto(productId, file, sortOrder) {
  const ext = EXTENSIONS[file.type] || 'jpg';
  const path = `${productId}/${Date.now()}-${sortOrder}.${ext}`;

  const upload = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (upload.error) throw new Error(upload.error.message);

  const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path);
  check(
    await supabase
      .from('product_photos')
      .insert({ product_id: productId, photo_url: data.publicUrl, sort_order: sortOrder })
  );
}

export async function removePhoto(photo) {
  check(await supabase.from('product_photos').delete().eq('id', photo.id));
  const path = storagePath(photo.photo_url);
  if (path) await supabase.storage.from(PHOTO_BUCKET).remove([path]);
}

// Saves a new photo order (UC-A8). photoIds = ids in the new order; the
// first becomes the main photo. Uses the database function when it exists.
export async function reorderPhotos(productId, photoIds) {
  const { error } = await supabase.rpc('reorder_photos', { p_product: productId, p_photo_ids: photoIds });
  if (!error) return;
  const missing = error.code === 'PGRST202' || /could not find the function/i.test(error.message);
  if (!missing) throw new Error(error.message);
  for (const [i, id] of photoIds.entries()) {
    check(await supabase.from('product_photos').update({ sort_order: i + 1 }).eq('id', id).eq('product_id', productId));
  }
}

// ".../storage/v1/object/public/product-photos/12/abc.jpg" -> "12/abc.jpg"
function storagePath(url) {
  const marker = `/object/public/${PHOTO_BUCKET}/`;
  const i = (url || '').indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

// Demo-only helper; does nothing on the live site
export async function resetDemoData() {}
