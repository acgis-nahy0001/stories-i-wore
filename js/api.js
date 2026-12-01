// =====================================================================
// Data access entry point. Every page imports from here.
//
// It picks ONE of two data layers that export the same functions:
//   js/api-live.js       -> Supabase (the real database), the default
//   js/demo/demo-api.js  -> sample data saved in this browser (offline)
//
// Demo mode is used when it is switched on (?demo=on), or automatically
// when the Supabase library can't be downloaded (no internet). That keeps
// the Showcase demo working even if the Wi-Fi drops.
// =====================================================================
import { DEMO_MODE } from './config.js';

let impl;
let fellBack = false;

if (DEMO_MODE) {
  impl = await import('./demo/demo-api.js');
} else {
  try {
    impl = await import('./api-live.js');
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
