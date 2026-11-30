// Thin bar at the top of every page while the site runs on demo data,
// with a one-click "Reset demo data" for the start of each judge visit.
import { resetDemoData } from './demo-api.js';

export function showModeBadge(offlineFallback) {
  const badge = document.createElement('div');
  badge.className = 'mode-badge';
  badge.setAttribute('role', 'note');

  const label = document.createElement('span');
  label.textContent = offlineFallback ? 'Offline · showing demo data' : 'Demo mode · sample data';

  const reset = document.createElement('button');
  reset.type = 'button';
  reset.textContent = 'Reset';
  reset.title = 'Put the sample items and orders back';
  reset.addEventListener('click', async () => {
    await resetDemoData();
    window.location.reload();
  });

  badge.append(label, reset);
  if (!offlineFallback) {
    const live = document.createElement('a');
    live.href = '?demo=off';
    live.textContent = 'Go live';
    live.title = 'Use the real Supabase database (needs internet)';
    badge.append(live);
  }
  const place = () => document.body.prepend(badge);
  if (document.body) place(); else document.addEventListener('DOMContentLoaded', place);
}
