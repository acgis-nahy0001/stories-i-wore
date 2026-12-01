-- Stories I Wore: choose which pieces show first and last in the shop.
-- The shop lists newest pieces first (ordered by created_at), so:
--   * the layered pearl necklace gets the newest date -> shown first
--     (home page "New in the closet", "See everything" and its category)
--   * the crochet two-piece set gets the oldest date -> shown last
-- Safe to run more than once.

update products
set created_at = timestamptz '2026-12-01 12:00:00+00'
where title = 'Layered pearl necklace';

update products
set created_at = timestamptz '2026-11-01 00:00:00+00'
where title = 'Crochet two-piece set';

-- Check: the pearl necklace should be the first row, the crochet set the last.
select id, title, created_at
from products
order by created_at desc;
