-- Seed the ingredient category dictionary (ported from the design prototype).
insert into ingredient_categories (normalized_name, category) values
  ('chicken breast', 'Meat & Seafood'),
  ('soy sauce', 'Pantry'),
  ('garlic', 'Produce'),
  ('broccoli', 'Produce'),
  ('rice', 'Pantry'),
  ('ginger', 'Produce'),
  ('salmon fillet', 'Meat & Seafood'),
  ('miso paste', 'Pantry'),
  ('butter', 'Dairy'),
  ('scallion', 'Produce'),
  ('beef chuck', 'Meat & Seafood'),
  ('onion', 'Produce'),
  ('carrot', 'Produce'),
  ('celery', 'Produce'),
  ('crushed tomatoes', 'Pantry'),
  ('red wine', 'Pantry'),
  ('parmesan', 'Dairy'),
  ('shrimp', 'Meat & Seafood'),
  ('lemon', 'Produce'),
  ('parsley', 'Produce'),
  ('baguette', 'Pantry')
on conflict (normalized_name) do nothing;

-- Household bootstrap (run once, manually, after both partners have signed up
-- via Supabase Auth). Replace the two auth.users ids below with the real ids
-- from the Auth dashboard, then run this block in the SQL editor.
--
-- with new_household as (
--   insert into households (name) values ('Our Kitchen') returning id
-- )
-- insert into profiles (id, household_id, display_name)
-- select '00000000-0000-0000-0000-000000000001'::uuid, id, 'Partner One' from new_household
-- union all
-- select '00000000-0000-0000-0000-000000000002'::uuid, id, 'Partner Two' from new_household;
