# Stories I Wore

A secondhand clothing shop with two separate parts:

- **Customer storefront** (public): Home, Shop, Item page, Our Story
- **Admin back office** (sign-in only): Login, Dashboard, Items, Item form

Built with plain HTML, CSS and JavaScript, hosted on GitHub Pages, with
Supabase for the database, admin login and photo storage.

This is the **Iteration II** build: the full shopping loop works.

**New in Iteration II**
- Customers: Cart (with a live count in the header), Checkout with no
  account, Order confirmation, price range filter, Lookbook, Behind the build
- Admin: Orders (confirm, complete, cancel), Categories (add, rename,
  delete), drag-to-reorder photos, sales insights on the Dashboard
- Security: admin rights tied to one account (`sql/iteration2.sql`),
  order status rules in the database, Content Security Policy on every page,
  honeypot against bot orders
- **Offline demo mode** for the Project Showcase (see below)

---

## Setup (about 1 hour, do it once)

### 1. Create the Supabase project
1. Sign in at supabase.com and click **New project**. Name it `stories-i-wore`.
   Save the database password somewhere safe.
2. Wait for the project to finish setting up (a minute or two).

### 2. Create the tables and security rules
1. In Supabase, open **SQL Editor** and click **New query**.
2. Open `sql/schema.sql` from this project, copy everything, paste it, click **Run**.
   You should see "Success. No rows returned".
3. Make another new query with everything from `sql/policies.sql`, and **Run** it.
4. Check: **Table Editor** now shows 5 tables, and `categories` has 5 rows.
   **Storage** shows a bucket called `product-photos`.

### 3. Create your admin account
1. **Authentication → Users → Add user → Create new user**.
   Use your email and a strong password you don't use anywhere else.
   Tick "Auto Confirm User".
2. **Authentication → Sign In / Providers** (may be called "Settings"):
   turn **off** "Allow new users to sign up".

### 4. Connect the site
1. In Supabase: **Project Settings → API** (or "Data API").
2. Copy the **Project URL** and the **publishable** (or "anon") key.
3. Paste them into `js/config.js`.
   **Never** paste the `service_role` / secret key anywhere.

### 4b. Run the Iteration II database script (once)
In Supabase **SQL Editor → New query**, paste everything from
`sql/iteration2.sql` and click **Run**. The last line should show your
email: that's the one account allowed to manage the shop.
(The site works without this script, but this is the secure version.)

### 4c. Add the new inventory to the live store (once)
After `dev` is merged into `main` (so the photos are online), paste
`sql/new-inventory.sql` into the Supabase SQL Editor and click **Run**.
It adds the 11 new pieces with their photos. Running it twice is safe.

### 5. Run it on your computer
The pages use JavaScript modules, so they must be opened through a small
local web server, not by double-clicking the file.

- In VS Code, install the **Live Server** extension.
- Right-click `index.html` → **Open with Live Server**.
- Admin side: go to `/admin/login.html` in the same browser tab.

### 6. Put it online (GitHub Pages)
1. Create a GitHub repository and upload this whole folder (or push with Git).
2. Repository **Settings → Pages** → Source: "Deploy from a branch",
   Branch: `main`, folder `/ (root)`. Save.
3. Wait a minute; your site appears at `https://YOUR-NAME.github.io/REPO-NAME/`.
4. On the same settings page, tick **Enforce HTTPS**.

---

---

## Demo mode (offline, for the Project Showcase)

The Showcase Wi-Fi can't be trusted, so the whole site can run on sample
data saved in the browser, with no internet at all.

- **Turn it on:** add `?demo=on` to any address, e.g.
  `http://127.0.0.1:5500/index.html?demo=on`. A dark bar at the top says
  "Demo mode · sample data". It stays on in that browser until you turn it off.
- **Turn it off:** click **Go live** in the bar (or add `?demo=off`).
- **Admin sign-in in demo mode:** `demo@storiesiwore.ca` / `showcase2026`
  (shown on the login page; they don't work on the real site).
- **Reset** in the bar puts the sample items and orders back. Press it
  before each judge visit so every demo starts the same.
- **Automatic fallback:** if the live site can't reach the internet, it
  switches to the demo data by itself and the bar says "Offline · showing demo data".
- Sample photos are in `demo-photos/`, and the sample items and orders in
  `js/demo/seed.js` (edit freely). Fonts are in `fonts/`, so the site looks
  right offline too.

The demo copies the database's rules (price from the product, only
available pieces can be ordered, status only moves forward, categories in
use can't be deleted), so it behaves like the real thing.

---

## Where things are

```text
index.html, shop.html, item.html, story.html   customer pages
cart.html, checkout.html, confirmation.html    shopping (Iteration II)
lookbook.html, build.html                      Lookbook, Behind the build
admin/                                         admin pages (sign-in only)
admin/orders.html, admin/categories.html       Iteration II admin pages
css/base.css      colours, fonts, buttons, forms (shared)
css/store.css     customer layout
css/admin.css     admin layout
js/config.js      YOUR Supabase URL and publishable key
js/supabase-client.js   creates the Supabase connection
js/api.js         picks the data layer: live Supabase or offline demo
js/api-live.js    every Supabase call lives here
js/demo/          offline demo data layer + sample data
js/cart.js        the cart (item ids in localStorage, never trusted)
js/render.js      safe helpers that put data on the page (no innerHTML)
js/validate.js    form rules
js/auth-guard.js  sends signed-out visitors to the admin login
js/pages/         one script per page
sql/schema.sql    tables, rules, price trigger
sql/policies.sql  Row Level Security + photo storage rules
sql/iteration2.sql admin-only rules, order status function, photo order function
fonts/            Bodoni Moda + Manrope (SIL Open Font License)
demo-photos/      photos used by demo mode
```

## Security checklist (run before each demo)

1. **Signed out**, open `admin/items.html` → you land on the login page.
2. **Signed out**, in the browser console on the Shop page, run:
   ```js
   const { supabase } = await import('./js/supabase-client.js');
   await supabase.from('products').update({ price: 1 }).eq('id', 1);
   ```
   → nothing changes (check in the admin Items page).
3. Add an item titled `<script>alert(1)</script>` → it shows as plain text, no pop-up. Then delete it.
4. Search the project for `service_role` → no results.
5. Mark an item **Sold** → it disappears from the Shop.
6. **Signed out**, in the console:
   ```js
   const { supabase } = await import('./js/supabase-client.js');
   await supabase.from('orders').select('*');
   ```
   → an empty list: visitors can never read orders.
7. Place an order with the note `<img src=x onerror=alert(1)>` → in admin
   Orders it shows as plain text.
8. Put one piece in two carts (two browsers), place both orders, confirm the
   first → confirming the second is refused and the piece shows "Already sold".

## Troubleshooting

| What you see | Likely cause | Fix |
| --- | --- | --- |
| "We couldn't load the closet right now" | Wrong URL or key in `js/config.js`, or the Supabase project is paused | Check `js/config.js`; in Supabase, restore the project if paused |
| Blank page, console says "CORS" or "module" | Opened the file directly | Use Live Server (step 5) |
| Login says "Email or password is incorrect" | Typo, or user not confirmed | Re-create the user with "Auto Confirm User" ticked |
| Photo upload fails | File over 5 MB, or not JPEG/PNG/WebP | Resize to about 1,200 px wide and try again |
| New item doesn't show on the Shop | Status is Sold | Set it to Available on the Items page |
| Dark "Demo mode" bar shows on the real site | Demo mode is on in this browser | Click **Go live** |
| Bar says "Offline · showing demo data" | No internet, or Supabase couldn't load | Connect (phone hotspot), then refresh |
