-- =====================================================================
-- Stories I Wore: Iteration II database changes
-- Run this THIRD (after schema.sql and policies.sql), once.
-- Supabase -> SQL Editor -> New query -> paste everything -> Run.
--
-- What it does:
--   1. admins table + is_admin(): admin rights belong to ONE account id,
--      not to "anyone signed in"
--   2. Every admin policy now checks is_admin()
--   3. Delivery orders must have an address
--   4. Indexes for the Orders page
--   5. set_order_status(): changes an order AND its pieces in one
--      transaction, and only allows New -> Confirmed -> Completed, or -> Cancelled
--   6. reorder_photos(): saves a new photo order in one step
-- The site still works if you haven't run this yet (it falls back to
-- simpler updates), but run it before the demo: it's the secure version.
-- =====================================================================

-- ---------- 1. Who is the admin? ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;   -- no policies: nobody can read it from the browser

-- Adds the account you created in Authentication -> Users.
-- (Public sign-ups are off, so today that is your account. If you ever
--  add another user, delete them from this table.)
insert into public.admins (user_id)
select id from auth.users order by created_at limit 1
on conflict do nothing;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- 2. Admin policies: only the admin's own account ----------
drop policy if exists "Admin manages categories" on public.categories;
create policy "Admin manages categories" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin manages products" on public.products;
create policy "Admin manages products" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin manages photos" on public.product_photos;
create policy "Admin manages photos" on public.product_photos
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin manages orders" on public.orders;
create policy "Admin manages orders" on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin manages order lines" on public.order_items;
create policy "Admin manages order lines" on public.order_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin reads photo files" on storage.objects;
create policy "Admin reads photo files" on storage.objects
  for select to authenticated using (bucket_id = 'product-photos' and public.is_admin());

drop policy if exists "Admin uploads photos" on storage.objects;
create policy "Admin uploads photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-photos' and public.is_admin());

drop policy if exists "Admin updates photos" on storage.objects;
create policy "Admin updates photos" on storage.objects
  for update to authenticated using (bucket_id = 'product-photos' and public.is_admin());

drop policy if exists "Admin deletes photos" on storage.objects;
create policy "Admin deletes photos" on storage.objects
  for delete to authenticated using (bucket_id = 'product-photos' and public.is_admin());

-- ---------- 3. Delivery orders need an address ----------
alter table public.orders drop constraint if exists delivery_needs_address;
alter table public.orders add constraint delivery_needs_address
  check (pickup_or_delivery = 'pickup'
         or (address is not null and char_length(trim(address)) > 0));

-- ---------- 4. Faster Orders page ----------
create index if not exists orders_status_created_idx on public.orders (status, created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);

-- ---------- 5. Change an order's status (and its pieces) safely ----------
create or replace function public.set_order_status(p_order uuid, p_status text)
returns int
language plpgsql security invoker
set search_path = public
as $$
declare
  v_old text;
  v_count int := 0;
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;

  select status into v_old from orders where id = p_order for update;
  if v_old is null then raise exception 'order_not_found'; end if;

  if not ((v_old = 'new'       and p_status in ('confirmed', 'cancelled')) or
          (v_old = 'confirmed' and p_status in ('completed', 'cancelled'))) then
    raise exception 'bad_transition % -> %', v_old, p_status;
  end if;

  -- Two orders for one piece: only the first one confirmed wins
  if p_status = 'confirmed' and exists (
      select 1 from order_items oi join products p on p.id = oi.product_id
      where oi.order_id = p_order and p.status <> 'available') then
    raise exception 'already_sold';
  end if;

  update orders set status = p_status where id = p_order;

  -- A New order never reserved its pieces, so cancelling it leaves them alone
  if not (p_status = 'cancelled' and v_old = 'new') then
    update products p set status = case p_status
             when 'confirmed' then 'reserved'
             when 'completed' then 'sold'
             else 'available' end
    from order_items oi
    where oi.order_id = p_order and oi.product_id = p.id
      and not (p_status = 'cancelled' and p.status = 'sold');
    get diagnostics v_count = row_count;
  end if;

  return v_count;   -- how many pieces changed (shown in the success message)
end;
$$;

-- ---------- 6. Save a new photo order ----------
create or replace function public.reorder_photos(p_product bigint, p_photo_ids bigint[])
returns void
language plpgsql security invoker
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  update product_photos ph
     set sort_order = array_position(p_photo_ids, ph.id)
   where ph.product_id = p_product and ph.id = any (p_photo_ids);
end;
$$;

-- Only signed-in users may call the functions (is_admin() narrows it to you)
revoke execute on function public.set_order_status(uuid, text) from public, anon;
revoke execute on function public.reorder_photos(bigint, bigint[]) from public, anon;
grant  execute on function public.set_order_status(uuid, text) to authenticated;
grant  execute on function public.reorder_photos(bigint, bigint[]) to authenticated;

-- Check: this should return one row (your account)
select u.email from public.admins a join auth.users u on u.id = a.user_id;
