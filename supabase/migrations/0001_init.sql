-- Our Kitchen: initial schema
-- Multi-household design (future-proof), but v1 ships with exactly one household.

create extension if not exists "uuid-ossp";

create table households (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamptz not null default now()
);

-- One row per authenticated user, linking them to a household.
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  household_id uuid not null references households (id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now()
);

create table recipes (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households (id) on delete cascade,
  title text not null,
  source_url text,
  source_domain text,
  image_url text,
  total_time_text text,
  base_servings int not null default 4,
  created_by uuid references profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table ingredients (
  id uuid primary key default uuid_generate_v4(),
  recipe_id uuid not null references recipes (id) on delete cascade,
  name text not null,
  amount numeric,
  unit text,
  raw_text text,
  position int not null default 0
);

create table steps (
  id uuid primary key default uuid_generate_v4(),
  recipe_id uuid not null references recipes (id) on delete cascade,
  position int not null default 0,
  text text not null
);

-- Seed dictionary for auto-categorizing ingredients. Looked up by normalized
-- name when an ingredient is added to the shopping list; not user-editable
-- directly (users re-categorize individual shopping_items rows instead).
create table ingredient_categories (
  normalized_name text primary key,
  category text not null
);

create table shopping_items (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households (id) on delete cascade,
  name text not null,
  normalized_name text not null,
  amount numeric not null default 0,
  unit text not null default '',
  category text not null default 'Pantry',
  checked boolean not null default false,
  sources text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- Merge matching happens on (household_id, normalized_name, unit).
create unique index shopping_items_merge_key
  on shopping_items (household_id, normalized_name, unit);

create index recipes_household_idx on recipes (household_id);
create index ingredients_recipe_idx on ingredients (recipe_id);
create index steps_recipe_idx on steps (recipe_id);
create index shopping_items_household_idx on shopping_items (household_id);

-- Helper: the caller's household, resolved once per statement.
create or replace function current_household_id()
returns uuid
language sql
security definer
stable
as $$
  select household_id from profiles where id = auth.uid()
$$;

alter table households enable row level security;
alter table ingredient_categories enable row level security;
alter table profiles enable row level security;
alter table recipes enable row level security;
alter table ingredients enable row level security;
alter table steps enable row level security;
alter table shopping_items enable row level security;

create policy "member reads own household" on households
  for select using (id = current_household_id());

create policy "any authenticated user reads categories" on ingredient_categories
  for select using (auth.role() = 'authenticated');

create policy "member reads household profiles" on profiles
  for select using (household_id = current_household_id());

create policy "member manages own profile" on profiles
  for update using (id = auth.uid());

create policy "member reads household recipes" on recipes
  for select using (household_id = current_household_id());
create policy "member inserts household recipes" on recipes
  for insert with check (household_id = current_household_id());
create policy "member updates household recipes" on recipes
  for update using (household_id = current_household_id());
create policy "member deletes household recipes" on recipes
  for delete using (household_id = current_household_id());

create policy "member reads household ingredients" on ingredients
  for select using (
    recipe_id in (select id from recipes where household_id = current_household_id())
  );
create policy "member inserts household ingredients" on ingredients
  for insert with check (
    recipe_id in (select id from recipes where household_id = current_household_id())
  );
create policy "member deletes household ingredients" on ingredients
  for delete using (
    recipe_id in (select id from recipes where household_id = current_household_id())
  );

create policy "member reads household steps" on steps
  for select using (
    recipe_id in (select id from recipes where household_id = current_household_id())
  );
create policy "member inserts household steps" on steps
  for insert with check (
    recipe_id in (select id from recipes where household_id = current_household_id())
  );
create policy "member deletes household steps" on steps
  for delete using (
    recipe_id in (select id from recipes where household_id = current_household_id())
  );

create policy "member reads household shopping items" on shopping_items
  for select using (household_id = current_household_id());
create policy "member inserts household shopping items" on shopping_items
  for insert with check (household_id = current_household_id());
create policy "member updates household shopping items" on shopping_items
  for update using (household_id = current_household_id());
create policy "member deletes household shopping items" on shopping_items
  for delete using (household_id = current_household_id());

-- Durable rate-limit ledger for the recipe-import endpoint (10/min/user).
-- A plain in-memory limiter wouldn't survive across serverless invocations,
-- so each attempt is logged here and the route counts the last 60 seconds.
create table import_requests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index import_requests_user_time_idx on import_requests (user_id, created_at);

alter table import_requests enable row level security;

create policy "user reads own import requests" on import_requests
  for select using (user_id = auth.uid());
create policy "user inserts own import requests" on import_requests
  for insert with check (user_id = auth.uid());

-- Atomic add-or-merge for the shopping list. Runs the whole match-then-
-- amount-sum-or-insert rule inside one statement so two simultaneous adds
-- (one from each partner's phone) can't race each other into duplicate rows.
create or replace function add_shopping_item(
  p_name text,
  p_normalized_name text,
  p_amount numeric,
  p_unit text,
  p_category text,
  p_source text
)
returns shopping_items
language plpgsql
security invoker
as $$
declare
  v_household_id uuid := current_household_id();
  v_row shopping_items;
begin
  insert into shopping_items (household_id, name, normalized_name, amount, unit, category, sources)
  values (v_household_id, p_name, p_normalized_name, p_amount, p_unit, p_category, array[p_source])
  on conflict (household_id, normalized_name, unit)
  do update set
    amount = shopping_items.amount + excluded.amount,
    sources = case
      when p_source = any(shopping_items.sources) then shopping_items.sources
      else shopping_items.sources || p_source
    end,
    updated_at = now()
  returning * into v_row;

  return v_row;
end;
$$;

-- Enable realtime for the shopping list.
alter publication supabase_realtime add table shopping_items;
