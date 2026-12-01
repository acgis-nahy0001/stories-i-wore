-- Stories I Wore: move the crochet two-piece set to the end of the shop lists.
-- The shop shows newest pieces first (ordered by created_at), so giving this
-- piece the oldest date puts it last in "See everything" and in its category.
-- Safe to run more than once.

update products
set created_at = timestamptz '2026-11-01 00:00:00+00'
where title = 'Crochet two-piece set';

-- Check: the crochet set should be the last row.
select id, title, created_at
from products
order by created_at desc;
