// =====================================================================
// Sample data for DEMO MODE (offline). Same shape as the Supabase tables.
// Photos live in /demo-photos so they work without internet.
// Edit freely: "Reset demo data" in the admin puts this version back.
// =====================================================================

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

export function buildSeed(now = Date.now()) {
  const at = (msAgo) => new Date(now - msAgo).toISOString();

  const categories = ['Tops', 'Bottoms', 'Sets', 'Dresses', 'Shoes', 'Accessories']
    .map((name, i) => ({ id: i + 1, name, created_at: at(60 * DAY) }));
  const cat = Object.fromEntries(categories.map((c) => [c.name, c.id]));

  const items = [
    // folder, title, category, size, condition, price, origin, status, measurements, description, photos, days ago
    ['01-crochet-two-piece-set', 'Crochet two-piece set', 'Sets', 'XS', 'New with tags', 60, 'Toronto, Canada', 'available',
      'Top: bust 30 in · Skirt: waist 25 in, length 15 in',
      'Hand-crocheted halter top and matching mini skirt in pink and violet stripes. Never worn; tags still on. Shot on a rooftop in the summer.', 4, 1],
    ['02-light-wash-straight-jeans', 'Light-wash straight-leg jeans', 'Bottoms', '26', 'Like new', 30, 'Ottawa, Canada', 'sold',
      'Waist 26 in · Inseam 31 in · Rise 11 in',
      'High-rise straight-leg jeans in a pale vintage wash. Worn twice.', 3, 12],
    ['03-white-square-neck-long-sleeve-top', 'White square-neck long-sleeve top', 'Tops', 'S', 'Like new', 35, 'Bangkok, Thailand', 'available',
      'Bust 32 in · Length 20 in',
      'Fitted ribbed knit with a wide square neckline. Bought at a market in Bangkok.', 2, 6],
    ['04-black-flared-jeans', 'Black flared jeans', 'Bottoms', '27', 'Good', 38, 'Kathmandu, Nepal', 'available',
      'Waist 27 in · Inseam 32 in · Flare 11 in',
      'Low-rise flares with a long leg line. Light fading at the hems, which suits the look.', 2, 7],
    ['05-white-ribbed-tank-top', 'White ribbed tank top', 'Tops', 'XS', 'New with tags', 40, 'Bangkok, Thailand', 'available',
      'Bust 29 in · Length 18 in',
      'High-neck ribbed tank in bright white. A wardrobe essential that goes with everything.', 2, 3],
    ['06-black-high-waisted-shorts', 'Black high-waisted shorts', 'Bottoms', 'S', 'Like new', 25, 'Dhaka, Bangladesh', 'reserved',
      'Waist 26 in · Length 11 in',
      'Structured high-waisted denim shorts with a clean hem.', 3, 9],
    ['07-beige-short-sleeve-shirt', 'Beige short-sleeve shirt', 'Tops', 'M', 'Good', 28, 'Dhaka, Bangladesh', 'available',
      'Bust 38 in · Length 22 in',
      'Relaxed cotton shirt in sand beige with a cropped boxy fit.', 2, 8],
    ['08-black-polka-dot-mini-skirt', 'Black polka-dot mini skirt', 'Bottoms', 'S', 'Like new', 32, 'Kathmandu, Nepal', 'available',
      'Waist 26 in · Length 16 in',
      'Floaty ruffled mini with tiny cream dots. Lined.', 2, 5],
    ['09-burgundy-patent-heels', 'Burgundy patent heels', 'Shoes', '7', 'Like new', 55, 'Toronto, Canada', 'available',
      'Heel 4 in',
      'Glossy pointed-toe pumps in deep burgundy. Worn once for a photoshoot.', 2, 4],
    ['10-cream-one-shoulder-top', 'Cream one-shoulder top', 'Tops', 'S', 'New with tags', 30, 'Bangkok, Thailand', 'sold',
      'Bust 31 in · Length 17 in',
      'Soft stretch one-shoulder top in warm cream.', 1, 14],
  ];

  const products = [];
  const product_photos = [];
  let photoId = 1;
  items.forEach(([folder, title, category, size, condition, price, origin, status, measurements, description, photoCount, daysAgo], i) => {
    const id = i + 1;
    products.push({
      id, category_id: cat[category], title, size, condition, price, origin, status,
      measurements, description, created_at: at(daysAgo * DAY),
    });
    for (let n = 1; n <= photoCount; n += 1) {
      product_photos.push({ id: photoId, product_id: id, photo_url: `demo-photos/${folder}/${n}.jpg`, sort_order: n });
      photoId += 1;
    }
  });

  const price = (id) => products.find((p) => p.id === id).price;
  const order = (id, name, email, phone, how, address, note, status, msAgo, productIds) => ({
    row: { id, customer_name: name, email, phone, pickup_or_delivery: how, address, note, status, created_at: at(msAgo) },
    productIds,
  });

  const seededOrders = [
    order('3f9a2c1b-6d4e-4a8b-9c2d-1e5f7a3b9c01', 'Maya Rahman', 'maya.rahman@example.com', '613-555-0142', 'delivery',
      '1385 Woodroffe Ave, Ottawa, ON K2G 1V8', 'Could you hold them until Saturday?', 'new', 2 * HOUR, [3, 9]),
    order('b71e04d2-8a3c-4f1e-b2d9-7c6a5e4f3d02', 'Jordan Lee', 'jordan.lee@example.com', '613-555-0188', 'pickup',
      null, null, 'new', 5 * HOUR, [8]),
    order('09c4a7e3-2b1d-4e8f-a6c3-5d9e8f7a6b03', 'Priya Shah', 'priya.shah@example.com', '343-555-0107', 'pickup',
      null, 'I can pick up after 5 pm on weekdays.', 'confirmed', 2 * DAY, [6]),
    order('5e2d8b4a-7c6f-4a1b-9e3d-2f8c7b6a5d04', 'Aisha Karim', 'aisha.k@example.com', '613-555-0123', 'delivery',
      '45 Baseline Rd, Ottawa, ON K2C 0A1', null, 'completed', 6 * DAY, [2]),
    order('c8a1f6e2-4d3b-4c9a-8f7e-6b5a4c3d2e05', 'Emily Tran', 'emily.tran@example.com', '819-555-0166', 'pickup',
      null, null, 'completed', 10 * DAY, [10]),
    order('e4b7c2a9-1f8d-4b6e-a3c5-9d2e1f0a8b06', 'Chris Martin', 'chris.m@example.com', '613-555-0199', 'pickup',
      null, 'Changed my mind, sorry!', 'cancelled', 8 * DAY, [7]),
  ];

  const orders = seededOrders.map((o) => o.row);
  const order_items = [];
  seededOrders.forEach((o) => o.productIds.forEach((pid) => {
    order_items.push({ id: order_items.length + 1, order_id: o.row.id, product_id: pid, price: price(pid), created_at: o.row.created_at });
  }));

  return {
    version: 1,
    categories, products, product_photos, orders, order_items,
    next: { category: categories.length + 1, product: products.length + 1, photo: photoId, orderItem: order_items.length + 1 },
  };
}
