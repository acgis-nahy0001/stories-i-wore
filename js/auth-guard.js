// =====================================================================
// Admin session check: every admin page (except login) runs this first.
// If nobody is signed in, the page sends them to the login page.
//
// Note: this is a convenience, not the real lock. Someone could skip this
// code in their browser, but Row Level Security in the database would
// still refuse every admin read or write without the admin's session.
// =====================================================================
import { getSession, onSignedOut, signOut } from './api.js';

export async function requireAdmin() {
  const session = await getSession();
  if (!session) {
    window.location.replace('login.html');
    return new Promise(() => {}); // stop the page script here while the browser leaves
  }

  // If the session ends in another tab, leave this page too
  onSignedOut(() => window.location.replace('login.html?loggedOut=1'));

  document.body.classList.remove('is-checking');
  setupLogout();
  showNewOrdersBadge();
  return session;
}

function setupLogout() {
  document.querySelectorAll('[data-logout]').forEach((button) => {
    button.addEventListener('click', async () => {
      await signOut();
      window.location.replace('login.html?loggedOut=1');
    });
  });
}

// Marigold badge next to "Orders" in the sidebar when there are new orders
async function showNewOrdersBadge() {
  const link = document.querySelector('[data-orders-link]');
  if (!link) return;
  try {
    const { countNewOrders } = await import('./api.js');
    const count = await countNewOrders();
    link.querySelector('.badge')?.remove();
    if (count > 0) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = String(count);
      badge.setAttribute('aria-label', `${count} new`);
      link.append(badge);
    }
  } catch (error) {
    console.error(error);
  }
}
