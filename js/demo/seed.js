// =====================================================================
// Sample data for DEMO MODE (offline). Same shape as the Supabase tables.
// Items 1-5 copy the live site; the rest are the new inventory from the
// photo library. Prices, sizes and descriptions of the new items are
// placeholders: edit them here (and add the real ones in the live admin).
// "Reset demo data" in the admin puts this version back.
//
// After changing this file, add 1 to SEED_VERSION: browsers that saved an
// older copy of the demo data then load the new one automatically.
// =====================================================================

export const SEED_VERSION = 3;

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

// One entry per item; the first photo is the main one
const ITEMS = [
  {
    "title": "Crochet two-piece set",
    "category": "Dresses",
    "size": "XS",
    "condition": "New with tags",
    "price": 60,
    "origin": "Canada",
    "status": "available",
    "measurements": "Bust 29.5 in · Waist 23.5 in",
    "description": "Fully crocheted with beaded strings. Custom made for me by a local boutique, Pretty Dunia Boutique.",
    "daysAgo": 40,
    "photos": [
      "demo-photos/01-crochet-two-piece-set/crochet-two-piece-set-1.jpg",
      "demo-photos/01-crochet-two-piece-set/crochet-two-piece-set-2.jpg"
    ]
  },
  {
    "title": "Zara Straight Leg Jeans",
    "category": "Bottoms",
    "size": "XS",
    "condition": "Good",
    "price": 20,
    "origin": null,
    "status": "available",
    "measurements": "Fits a 24 in waist",
    "description": "Straight-leg light-wash jeans from Zara.",
    "daysAgo": 24,
    "photos": [
      "demo-photos/02-zara-straight-leg-jeans/zara-straight-leg-jeans-1.jpg",
      "demo-photos/02-zara-straight-leg-jeans/zara-straight-leg-jeans-2.jpg",
      "demo-photos/02-zara-straight-leg-jeans/zara-straight-leg-jeans-3.jpg"
    ]
  },
  {
    "title": "Garage low waist Black flare jeans",
    "category": "Bottoms",
    "size": "00/0 (XS)",
    "condition": "Good",
    "price": 25,
    "origin": null,
    "status": "available",
    "measurements": "Fits a 24 in waist",
    "description": "Low-waist black flares, originally from Garage.",
    "daysAgo": 26,
    "photos": [
      "demo-photos/03-garage-low-waist-black-flare-jeans/garage-low-waist-black-flare-jeans-1.jpg",
      "demo-photos/03-garage-low-waist-black-flare-jeans/garage-low-waist-black-flare-jeans-2.jpg"
    ]
  },
  {
    "title": "White Ribbed tank top",
    "category": "Tops",
    "size": "XS",
    "condition": "Like new",
    "price": 40,
    "origin": "Bangkok, Thailand",
    "status": "available",
    "measurements": "Bust 29.5 in · Waist 23.5 in",
    "description": "Originally bought from a wholesale market in Bangkok, Thailand. Has been with me for 7 years.",
    "daysAgo": 27,
    "photos": [
      "demo-photos/04-white-ribbed-tank-top-bangkok/white-ribbed-tank-top-1.jpg",
      "demo-photos/04-white-ribbed-tank-top-bangkok/white-ribbed-tank-top-2.jpg",
      "demo-photos/04-white-ribbed-tank-top-bangkok/white-ribbed-tank-top-3.jpg",
      "demo-photos/04-white-ribbed-tank-top-bangkok/white-ribbed-tank-top-4.jpg",
      "demo-photos/04-white-ribbed-tank-top-bangkok/white-ribbed-tank-top-5.jpg",
      "demo-photos/04-white-ribbed-tank-top-bangkok/white-ribbed-tank-top-6.jpg",
      "demo-photos/04-white-ribbed-tank-top-bangkok/white-ribbed-tank-top-7.jpg"
    ]
  },
  {
    "title": "Zara White Ribbed tank",
    "category": "Tops",
    "size": "XS",
    "condition": "Like new",
    "price": 20,
    "origin": "Canada",
    "status": "reserved",
    "measurements": "Bust 29.5 in · Waist 23.5 in",
    "description": "White ribbed tank, originally from Zara Canada. Selling because I already have another one.",
    "daysAgo": 28,
    "photos": [
      "demo-photos/05-zara-white-ribbed-tank/zara-white-ribbed-tank-1.jpg",
      "demo-photos/05-zara-white-ribbed-tank/zara-white-ribbed-tank-2.jpg"
    ]
  },
  {
    "title": "Beige short-sleeve shirt",
    "category": "Tops",
    "size": "XS",
    "condition": "Like new",
    "price": 28,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Fitted button-up in sand beige with a cropped, structured waist.",
    "daysAgo": 2,
    "photos": [
      "demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-1.jpg",
      "demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-2.jpg",
      "demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-3.jpg",
      "demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-4.jpg",
      "demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-5.jpg",
      "demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-6.jpg",
      "demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-7.jpg",
      "demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-8.jpg"
    ]
  },
  {
    "title": "Black polka-dot mini skirt",
    "category": "Bottoms",
    "size": "XS",
    "condition": "Like new",
    "price": 30,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Ruffled mini skirt with tiny cream dots. Lots of movement.",
    "daysAgo": 3,
    "photos": [
      "demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-1.jpg",
      "demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-2.jpg",
      "demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-3.jpg",
      "demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-4.jpg",
      "demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-5.jpg",
      "demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-6.jpg",
      "demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-7.jpg",
      "demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-8.jpg"
    ]
  },
  {
    "title": "Burgundy vegan patent leather heels",
    "category": "Shoes",
    "size": "7",
    "condition": "Like new",
    "price": 45,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Glossy pointed-toe pumps in deep burgundy vegan patent leather.",
    "daysAgo": 1,
    "photos": [
      "demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-1.jpg",
      "demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-2.jpg",
      "demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-3.jpg",
      "demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-4.jpg",
      "demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-5.jpg",
      "demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-6.jpg",
      "demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-7.jpg",
      "demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-8.jpg"
    ]
  },
  {
    "title": "Layered pearl necklace",
    "category": "Accessories",
    "size": "One size",
    "condition": "Like new",
    "price": 25,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Three strands of pearls with a fine gold chain, made to layer.",
    "daysAgo": 0,
    "photos": [
      "demo-photos/09-layered-pearl-necklace/layered-pearl-necklace-1.jpg",
      "demo-photos/09-layered-pearl-necklace/layered-pearl-necklace-2.jpg",
      "demo-photos/09-layered-pearl-necklace/layered-pearl-necklace-3.jpg"
    ]
  },
  {
    "title": "Gold choker and jhumka earrings set",
    "category": "Accessories",
    "size": "One size",
    "condition": "Like new",
    "price": 40,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Gold-tone choker with matching jhumka earrings. Perfect with a saree or lehenga.",
    "daysAgo": 5,
    "photos": [
      "demo-photos/10-gold-choker-and-jhumka-earrings-set/gold-choker-and-jhumka-earrings-1.jpg",
      "demo-photos/10-gold-choker-and-jhumka-earrings-set/gold-choker-and-jhumka-earrings-2.jpg",
      "demo-photos/10-gold-choker-and-jhumka-earrings-set/gold-choker-and-jhumka-earrings-3.jpg",
      "demo-photos/10-gold-choker-and-jhumka-earrings-set/gold-choker-and-jhumka-earrings-4.jpg"
    ]
  },
  {
    "title": "Blue mock-neck top",
    "category": "Tops",
    "size": "XS",
    "condition": "Like new",
    "price": 22,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Sleeveless mock-neck top in dusty blue with soft ruching.",
    "daysAgo": 6,
    "photos": [
      "demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-1.jpg",
      "demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-2.jpg",
      "demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-3.jpg",
      "demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-4.jpg",
      "demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-5.jpg",
      "demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-6.jpg",
      "demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-7.jpg",
      "demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-8.jpg"
    ]
  },
  {
    "title": "White high-waist trousers",
    "category": "Bottoms",
    "size": "XS",
    "condition": "Like new",
    "price": 30,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Crisp white high-waist trousers with a straight leg.",
    "daysAgo": 7,
    "photos": [
      "demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-1.jpg",
      "demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-2.jpg",
      "demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-3.jpg",
      "demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-4.jpg",
      "demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-5.jpg",
      "demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-6.jpg",
      "demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-7.jpg",
      "demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-8.jpg"
    ]
  },
  {
    "title": "Beige utility shirt",
    "category": "Tops",
    "size": "XS",
    "condition": "Like new",
    "price": 32,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Lightweight utility shirt with flap pockets and a relaxed fit.",
    "daysAgo": 8,
    "photos": [
      "demo-photos/14-beige-utility-shirt/beige-utility-shirt-1.jpg",
      "demo-photos/14-beige-utility-shirt/beige-utility-shirt-2.jpg",
      "demo-photos/14-beige-utility-shirt/beige-utility-shirt-3.jpg",
      "demo-photos/14-beige-utility-shirt/beige-utility-shirt-4.jpg",
      "demo-photos/14-beige-utility-shirt/beige-utility-shirt-5.jpg",
      "demo-photos/14-beige-utility-shirt/beige-utility-shirt-6.jpg",
      "demo-photos/14-beige-utility-shirt/beige-utility-shirt-7.jpg",
      "demo-photos/14-beige-utility-shirt/beige-utility-shirt-8.jpg"
    ]
  },
  {
    "title": "Brown wide-leg trousers",
    "category": "Bottoms",
    "size": "XS",
    "condition": "Like new",
    "price": 35,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Pleated wide-leg trousers in deep chocolate brown. Dramatic movement.",
    "daysAgo": 9,
    "photos": [
      "demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-1.jpg",
      "demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-2.jpg",
      "demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-3.jpg",
      "demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-4.jpg",
      "demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-5.jpg",
      "demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-6.jpg",
      "demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-7.jpg"
    ]
  },
  {
    "title": "Floral smocked top",
    "category": "Tops",
    "size": "XS",
    "condition": "Like new",
    "price": 24,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Smocked cami with a blue floral print and ruffled straps.",
    "daysAgo": 10,
    "photos": [
      "demo-photos/16-floral-smocked-top/floral-smocked-top-1.jpg",
      "demo-photos/16-floral-smocked-top/floral-smocked-top-2.jpg",
      "demo-photos/16-floral-smocked-top/floral-smocked-top-3.jpg"
    ]
  },
  {
    "title": "Black pinstripe trousers",
    "category": "Bottoms",
    "size": "XS",
    "condition": "Like new",
    "price": 30,
    "origin": null,
    "status": "available",
    "measurements": null,
    "description": "Tailored black trousers with a fine pinstripe and straight leg.",
    "daysAgo": 1,
    "photos": [
      "demo-photos/17-black-pinstripe-trousers/black-pinstripe-trousers-1.jpg",
      "demo-photos/17-black-pinstripe-trousers/black-pinstripe-trousers-2.jpg",
      "demo-photos/17-black-pinstripe-trousers/black-pinstripe-trousers-3.jpg",
      "demo-photos/17-black-pinstripe-trousers/black-pinstripe-trousers-4.jpg",
      "demo-photos/17-black-pinstripe-trousers/black-pinstripe-trousers-5.jpg"
    ]
  },
  {
    "title": "White square-neck long-sleeve top",
    "category": "Tops",
    "size": "XS",
    "condition": "Like new",
    "price": 35,
    "origin": null,
    "status": "sold",
    "measurements": null,
    "description": "Fitted ribbed long-sleeve top.",
    "daysAgo": 30,
    "photos": [
      "demo-photos/sold/white-square-neck-long-sleeve-top-1.jpg"
    ]
  },
  {
    "title": "Cream one-shoulder top",
    "category": "Tops",
    "size": "XS",
    "condition": "New with tags",
    "price": 30,
    "origin": null,
    "status": "sold",
    "measurements": null,
    "description": "Soft stretch one-shoulder top in warm cream.",
    "daysAgo": 32,
    "photos": [
      "demo-photos/sold/cream-one-shoulder-top-1.jpg"
    ]
  }
];

export function buildSeed(now = Date.now()) {
  const at = (msAgo) => new Date(now - msAgo).toISOString();

  const categories = ['Tops', 'Bottoms', 'Dresses', 'Shoes', 'Accessories']
    .map((name, i) => ({ id: i + 1, name, created_at: at(60 * DAY) }));
  const cat = Object.fromEntries(categories.map((c) => [c.name, c.id]));

  const products = [];
  const product_photos = [];
  let photoId = 1;
  ITEMS.forEach((item, i) => {
    const id = i + 1;
    products.push({
      id, category_id: cat[item.category], title: item.title, size: item.size, condition: item.condition,
      price: item.price, origin: item.origin, status: item.status, measurements: item.measurements,
      description: item.description, created_at: at(item.daysAgo * DAY),
    });
    item.photos.forEach((url, n) => {
      product_photos.push({ id: photoId, product_id: id, photo_url: url, sort_order: n + 1 });
      photoId += 1;
    });
  });
  const idOf = (title) => products.find((p) => p.title === title).id;

  const price = (id) => products.find((p) => p.id === id).price;
  const order = (id, name, email, phone, how, address, note, status, msAgo, titles) => ({
    row: { id, customer_name: name, email, phone, pickup_or_delivery: how, address, note, status, created_at: at(msAgo) },
    productIds: titles.map(idOf),
  });

  // Sample customers (made up)
  const seededOrders = [
    order('3f9a2c1b-6d4e-4a8b-9c2d-1e5f7a3b9c01', 'Maya Rahman', 'maya.rahman@example.com', '613-555-0142', 'delivery',
      '1385 Woodroffe Ave, Ottawa, ON K2G 1V8', 'Could you hold them until Saturday?', 'new', 2 * HOUR,
      ['Layered pearl necklace', 'Burgundy vegan patent leather heels']),
    order('b71e04d2-8a3c-4f1e-b2d9-7c6a5e4f3d02', 'Jordan Lee', 'jordan.lee@example.com', '613-555-0188', 'pickup',
      null, null, 'new', 5 * HOUR, ['Black polka-dot mini skirt']),
    order('09c4a7e3-2b1d-4e8f-a6c3-5d9e8f7a6b03', 'Priya Shah', 'priya.shah@example.com', '343-555-0107', 'pickup',
      null, 'I can pick up after 5 pm on weekdays.', 'confirmed', 2 * DAY, ['Zara White Ribbed tank']),
    order('5e2d8b4a-7c6f-4a1b-9e3d-2f8c7b6a5d04', 'Aisha Karim', 'aisha.k@example.com', '613-555-0123', 'delivery',
      '45 Baseline Rd, Ottawa, ON K2C 0A1', null, 'completed', 6 * DAY, ['White square-neck long-sleeve top']),
    order('c8a1f6e2-4d3b-4c9a-8f7e-6b5a4c3d2e05', 'Emily Tran', 'emily.tran@example.com', '819-555-0166', 'pickup',
      null, null, 'completed', 10 * DAY, ['Cream one-shoulder top']),
    order('e4b7c2a9-1f8d-4b6e-a3c5-9d2e1f0a8b06', 'Chris Martin', 'chris.m@example.com', '613-555-0199', 'pickup',
      null, 'Changed my mind, sorry!', 'cancelled', 8 * DAY, ['Beige utility shirt']),
  ];

  const orders = seededOrders.map((o) => o.row);
  const order_items = [];
  seededOrders.forEach((o) => o.productIds.forEach((pid) => {
    order_items.push({ id: order_items.length + 1, order_id: o.row.id, product_id: pid, price: price(pid), created_at: o.row.created_at });
  }));

  return {
    version: SEED_VERSION,
    categories, products, product_photos, orders, order_items,
    next: { category: categories.length + 1, product: products.length + 1, photo: photoId, orderItem: order_items.length + 1 },
  };
}
