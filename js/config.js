// =====================================================================
// YOUR SETTINGS: the only file you need to edit to connect the site.
// Find both values in Supabase: Project Settings -> API (or "Data API").
//
// The publishable key (also called the "anon" key) is SAFE to put here:
// Row Level Security in sql/policies.sql decides what it is allowed to do.
// NEVER paste the "service_role" / secret key anywhere in this project.
// =====================================================================

export const SUPABASE_URL = 'https://deefrmnsrxphmacwritd.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_xi2b9Tyoua5-AKe8iknx-Q_aRBA6DgT';

export const PHOTO_BUCKET = 'product-photos';

// ---------------------------------------------------------------------
// DEMO MODE (for the Project Showcase, where Wi-Fi can't be trusted)
// Turn it on by opening any page with ?demo=on, and off with ?demo=off.
// The choice is remembered in this browser. In demo mode the whole site
// runs on sample data saved in the browser: no internet needed.
// ---------------------------------------------------------------------
const params = new URLSearchParams(window.location.search);
if (params.get('demo') === 'on') localStorage.setItem('siw-demo', 'on');
if (params.get('demo') === 'off') localStorage.removeItem('siw-demo');

export const DEMO_MODE = localStorage.getItem('siw-demo') === 'on';

// Sign-in details for the demo admin (demo mode only; they do nothing on the live site)
export const DEMO_ADMIN = { email: 'demo@storiesiwore.ca', password: 'showcase2026' };
