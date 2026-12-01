-- Stories I Wore: tidy the burgundy heels photos.
--   * photo 3 (close-up of both heels on newspaper) becomes the main photo
--   * photo 2, a near-duplicate of photo 3, is removed from the listing
--     (the image file stays in the repo; only the listing stops using it)
-- Safe to run more than once.

delete from product_photos
where photo_url like '%/burgundy-patent-heels-2.jpg';

-- New order: 3 first, then 1, 4, 5, 6, 7, 8
update product_photos ph
set sort_order = o.pos
from (values
  ('burgundy-patent-heels-3.jpg', 1),
  ('burgundy-patent-heels-1.jpg', 2),
  ('burgundy-patent-heels-4.jpg', 3),
  ('burgundy-patent-heels-5.jpg', 4),
  ('burgundy-patent-heels-6.jpg', 5),
  ('burgundy-patent-heels-7.jpg', 6),
  ('burgundy-patent-heels-8.jpg', 7)
) as o(file, pos)
where ph.photo_url like '%/' || o.file;

-- Check: seven heels photos, heels-3 first
select ph.sort_order, ph.photo_url
from product_photos ph
join products p on p.id = ph.product_id
where p.title = 'Burgundy vegan patent leather heels'
order by ph.sort_order;
