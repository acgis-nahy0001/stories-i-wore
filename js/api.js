// =====================================================================
// Data access entry point. Every page imports from here.
//
// It picks ONE of two data layers that export the same functions:
//   js/api-live.js       -> Supabase (the real database), the default
//   js/demo/demo-api.js  -> sample data saved in this browser (offline)
//
// Demo mode is used when it is switched on (?demo=on), or automatically
// when there is no internet: either the Supabase library can't be
// downloaded, or it loads from the browser's cache but the database
// itself can't be reached. That keeps the Showcase demo working even if
// the Wi-Fi drops.
// =====================================================================
import { DEMO_MODE, SUPABASE_URL, SUPABASE_KEY } from './config.js';

let impl;
let fellBack = false;

// Can this browser reach the database right now? Any answer from Supabase
// (even an error code) means yes; only a network failure or a 4-second
// timeout means no.
async function databaseReachable() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/categories?select=id&limit=1`, {
      headers: { apikey: SUPABASE_KEY },
      signal: controller.signal,
    });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

if (DEMO_MODE) {
  impl = await import('./demo/demo-api.js');
} else {
  try {
    impl = await import('./api-live.js');
    if (!(await databaseReachable())) throw new Error('The database could not be reached.');
  } catch (error) {
    console.warn('Supabase could not be loaded (offline?). Using the offline demo data.', error);
    impl = await import('./demo/demo-api.js');
    fellBack = true;
  }
}

export const MODE = impl.MODE;           // 'live' or 'demo'
export const OFFLINE_FALLBACK = fellBack; // true = wanted live, but there was no connection

// Small label in the corner so nobody mistakes sample data for the real shop
if (MODE === 'demo') {
  const { showModeBadge } = await import('./demo/mode-badge.js');
  showModeBadge(fellBack);
}

export const {
  getSession, onSignedOut, signIn, signOut,
  getCategories, getProducts, getProduct, getProductsByIds,
  placeOrder,
  countProducts, countNewOrders,
  getOrders, setOrderStatus,
  getCategoriesWithCounts, addCategory, renameCategory, deleteCategory,
  createProduct, updateProduct, setProductStatus, deleteProduct,
  addPhoto, removePhoto, reorderPhotos,
  resetDemoData,
} = impl;
