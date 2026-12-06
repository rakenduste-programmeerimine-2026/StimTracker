-- Each product is saved once per user. "Monster" and " monster" are the same
-- product, like sameProduct() in src/lib/favorites/types.ts, so the name is
-- compared without case and surrounding spaces. A second insert fails with
-- 23505 (unique_violation), which the app shows as "already a favorite".
--
-- The index starts with user_id, so it also serves "this user's favorites".

create unique index favorites_user_product_key
  on public.favorites (user_id, substance, lower(btrim(label)), amount_mg);
