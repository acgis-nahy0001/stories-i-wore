-- =====================================================================
-- Stories I Wore: add the new inventory to the LIVE store (run once)
-- Supabase -> SQL Editor -> New query -> paste everything -> Run.
--
-- Run it AFTER dev is merged into main, because the photos are served
-- from your GitHub Pages site (demo-photos/ folder).
-- Safe to run twice: an item whose title already exists is skipped.
-- Prices, sizes and descriptions can be edited later in the admin.
-- =====================================================================

-- New category for the heels (does nothing if it already exists)
insert into public.categories (name) values ('Shoes'), ('Accessories'), ('Tops'), ('Bottoms')
on conflict (name) do nothing;

do $$
declare
  new_id bigint;
begin

  -- Beige short-sleeve shirt
  if not exists (select 1 from public.products where title = 'Beige short-sleeve shirt') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Tops'),
            'Beige short-sleeve shirt', 'XS', 'Like new', 28, null, 'available',
            null, 'Fitted button-up in sand beige with a cropped, structured waist.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-3.jpg', 3),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-4.jpg', 4),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-5.jpg', 5),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-6.jpg', 6),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-7.jpg', 7),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/06-beige-short-sleeve-shirt/beige-short-sleeve-shirt-8.jpg', 8);
  end if;

  -- Black polka-dot mini skirt
  if not exists (select 1 from public.products where title = 'Black polka-dot mini skirt') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Bottoms'),
            'Black polka-dot mini skirt', 'XS', 'Like new', 30, null, 'available',
            null, 'Ruffled mini skirt with tiny cream dots. Lots of movement.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-3.jpg', 3),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-4.jpg', 4),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-5.jpg', 5),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-6.jpg', 6),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-7.jpg', 7),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/07-black-polka-dot-mini-skirt/black-polka-dot-mini-skirt-8.jpg', 8);
  end if;

  -- Burgundy vegan patent leather heels
  if not exists (select 1 from public.products where title = 'Burgundy vegan patent leather heels') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Shoes'),
            'Burgundy vegan patent leather heels', '7', 'Like new', 45, null, 'available',
            null, 'Glossy pointed-toe pumps in deep burgundy vegan patent leather.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-3.jpg', 3),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-4.jpg', 4),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-5.jpg', 5),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-6.jpg', 6),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-7.jpg', 7),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/08-burgundy-vegan-patent-leather-heels/burgundy-patent-heels-8.jpg', 8);
  end if;

  -- Layered pearl necklace
  if not exists (select 1 from public.products where title = 'Layered pearl necklace') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Accessories'),
            'Layered pearl necklace', 'One size', 'Like new', 25, null, 'available',
            null, 'Three strands of pearls with a fine gold chain, made to layer.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/09-layered-pearl-necklace/layered-pearl-necklace-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/09-layered-pearl-necklace/layered-pearl-necklace-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/09-layered-pearl-necklace/layered-pearl-necklace-3.jpg', 3);
  end if;

  -- Gold choker and jhumka earrings set
  if not exists (select 1 from public.products where title = 'Gold choker and jhumka earrings set') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Accessories'),
            'Gold choker and jhumka earrings set', 'One size', 'Like new', 40, null, 'available',
            null, 'Gold-tone choker with matching jhumka earrings. Perfect with a saree or lehenga.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/10-gold-choker-and-jhumka-earrings-set/gold-choker-and-jhumka-earrings-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/10-gold-choker-and-jhumka-earrings-set/gold-choker-and-jhumka-earrings-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/10-gold-choker-and-jhumka-earrings-set/gold-choker-and-jhumka-earrings-3.jpg', 3),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/10-gold-choker-and-jhumka-earrings-set/gold-choker-and-jhumka-earrings-4.jpg', 4);
  end if;

  -- Blue mock-neck top
  if not exists (select 1 from public.products where title = 'Blue mock-neck top') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Tops'),
            'Blue mock-neck top', 'XS', 'Like new', 22, null, 'available',
            null, 'Sleeveless mock-neck top in dusty blue with soft ruching.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-3.jpg', 3),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-4.jpg', 4),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-5.jpg', 5),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-6.jpg', 6),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-7.jpg', 7),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/12-blue-mock-neck-top/blue-mock-neck-top-8.jpg', 8);
  end if;

  -- White high-waist trousers
  if not exists (select 1 from public.products where title = 'White high-waist trousers') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Bottoms'),
            'White high-waist trousers', 'XS', 'Like new', 30, null, 'available',
            null, 'Crisp white high-waist trousers with a straight leg.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-3.jpg', 3),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-4.jpg', 4),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-5.jpg', 5),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-6.jpg', 6),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-7.jpg', 7),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/13-white-high-waist-trousers/white-high-waist-trousers-8.jpg', 8);
  end if;

  -- Beige utility shirt
  if not exists (select 1 from public.products where title = 'Beige utility shirt') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Tops'),
            'Beige utility shirt', 'XS', 'Like new', 32, null, 'available',
            null, 'Lightweight utility shirt with flap pockets and a relaxed fit.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/14-beige-utility-shirt/beige-utility-shirt-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/14-beige-utility-shirt/beige-utility-shirt-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/14-beige-utility-shirt/beige-utility-shirt-3.jpg', 3),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/14-beige-utility-shirt/beige-utility-shirt-4.jpg', 4),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/14-beige-utility-shirt/beige-utility-shirt-5.jpg', 5),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/14-beige-utility-shirt/beige-utility-shirt-6.jpg', 6),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/14-beige-utility-shirt/beige-utility-shirt-7.jpg', 7),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/14-beige-utility-shirt/beige-utility-shirt-8.jpg', 8);
  end if;

  -- Brown wide-leg trousers
  if not exists (select 1 from public.products where title = 'Brown wide-leg trousers') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Bottoms'),
            'Brown wide-leg trousers', 'XS', 'Like new', 35, null, 'available',
            null, 'Pleated wide-leg trousers in deep chocolate brown. Dramatic movement.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-3.jpg', 3),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-4.jpg', 4),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-5.jpg', 5),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-6.jpg', 6),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/15-brown-wide-leg-trousers/brown-wide-leg-trousers-7.jpg', 7);
  end if;

  -- Floral smocked top
  if not exists (select 1 from public.products where title = 'Floral smocked top') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Tops'),
            'Floral smocked top', 'XS', 'Like new', 24, null, 'available',
            null, 'Smocked cami with a blue floral print and ruffled straps.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/16-floral-smocked-top/floral-smocked-top-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/16-floral-smocked-top/floral-smocked-top-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/16-floral-smocked-top/floral-smocked-top-3.jpg', 3);
  end if;

  -- Black pinstripe trousers
  if not exists (select 1 from public.products where title = 'Black pinstripe trousers') then
    insert into public.products (category_id, title, size, condition, price, origin, status, measurements, description)
    values ((select id from public.categories where name = 'Bottoms'),
            'Black pinstripe trousers', 'XS', 'Like new', 30, null, 'available',
            null, 'Tailored black trousers with a fine pinstripe and straight leg.')
    returning id into new_id;
    insert into public.product_photos (product_id, photo_url, sort_order) values
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/17-black-pinstripe-trousers/black-pinstripe-trousers-1.jpg', 1),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/17-black-pinstripe-trousers/black-pinstripe-trousers-2.jpg', 2),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/17-black-pinstripe-trousers/black-pinstripe-trousers-3.jpg', 3),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/17-black-pinstripe-trousers/black-pinstripe-trousers-4.jpg', 4),
      (new_id, 'https://acgis-nahy0001.github.io/stories-i-wore/demo-photos/17-black-pinstripe-trousers/black-pinstripe-trousers-5.jpg', 5);
  end if;
end $$;

-- Check: the new pieces and how many photos each has
select p.title, p.price, count(ph.id) as photos
from public.products p left join public.product_photos ph on ph.product_id = p.id
group by p.id order by p.created_at desc;
