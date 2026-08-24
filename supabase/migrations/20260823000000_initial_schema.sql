-- Extensions
create extension if not exists "pg_trgm";

-- 1. Profiles Table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text unique,
  timezone text not null default 'America/Sao_Paulo',
  kcal_goal numeric default 2000,
  protein_goal_g numeric default 150,
  carbs_goal_g numeric default 200,
  fat_goal_g numeric default 65,
  created_at timestamptz not null default now()
);

-- 2. Foods Table (TACO, USDA, CUSTOM)
create table if not exists public.foods (
  id bigint generated always as identity primary key,
  source text not null check (source in ('TACO', 'USDA', 'CUSTOM')),
  external_id text,
  canonical_name text not null,
  aliases text[] not null default '{}',
  food_state text, -- cru, cozido, grelhado, assado, frito etc.
  kcal_per_100g numeric not null,
  protein_per_100g numeric not null,
  carbs_per_100g numeric not null,
  fat_per_100g numeric not null,
  fiber_per_100g numeric default 0,
  searchable_name text generated always as (lower(canonical_name)) stored,
  unique(source, external_id)
);

-- Indexes for Foods
create index if not exists idx_foods_searchable_name on public.foods using gin (searchable_name gin_trgm_ops);
create index if not exists idx_foods_aliases on public.foods using gin (aliases);
create index if not exists idx_foods_source on public.foods(source);

-- 3. Meals Table
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  source text not null check (source in ('PWA', 'WHATSAPP')),
  meal_type text not null default 'lunch' check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  eaten_at timestamptz not null default now(),
  image_path text,
  image_deleted_at timestamptz,
  ai_confidence numeric,
  status text not null default 'analyzed'
    check (status in ('analyzed', 'corrected', 'saved', 'failed')),
  total_kcal numeric not null default 0,
  total_protein_g numeric not null default 0,
  total_carbs_g numeric not null default 0,
  total_fat_g numeric not null default 0,
  ai_raw_json jsonb,
  created_at timestamptz not null default now()
);

-- Indexes for Meals
create index if not exists idx_meals_profile_eaten on public.meals(profile_id, eaten_at desc);
create index if not exists idx_meals_image_deleted on public.meals(image_deleted_at) where image_path is not null;

-- 4. Meal Items Table
create table if not exists public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals(id) on delete cascade,
  food_id bigint references public.foods(id) on delete set null,
  detected_name text not null,
  estimated_grams numeric,
  corrected_grams numeric,
  used_grams numeric not null,
  confidence numeric,
  is_user_confirmed boolean not null default false,
  notes text,
  kcal numeric not null,
  protein_g numeric not null,
  carbs_g numeric not null,
  fat_g numeric not null
);

-- Indexes for Meal Items
create index if not exists idx_meal_items_meal_id on public.meal_items(meal_id);
create index if not exists idx_meal_items_food_id on public.meal_items(food_id);

-- 5. Food Corrections Table
create table if not exists public.food_corrections (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  meal_item_id uuid not null references public.meal_items(id) on delete cascade,
  correction_type text not null, -- 'grams', 'food_match', 'deleted', 'manual_add'
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz not null default now()
);

-- Indexes for Food Corrections
create index if not exists idx_food_corrections_profile on public.food_corrections(profile_id);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.foods enable row level security;
alter table public.meals enable row level security;
alter table public.meal_items enable row level security;
alter table public.food_corrections enable row level security;

-- RLS Policies
-- Profiles: user can only select/update their own profile
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Foods: public read for all authenticated and anon users, insert for service role or authenticated for custom
create policy "Anyone can view foods" on public.foods
  for select using (true);

create policy "Users can insert custom foods" on public.foods
  for insert with check (auth.uid() is not null and source = 'CUSTOM');

-- Meals: users can only manage their own meals
create policy "Users can view own meals" on public.meals
  for select using (auth.uid() = profile_id);

create policy "Users can insert own meals" on public.meals
  for insert with check (auth.uid() = profile_id);

create policy "Users can update own meals" on public.meals
  for update using (auth.uid() = profile_id);

create policy "Users can delete own meals" on public.meals
  for delete using (auth.uid() = profile_id);

-- Meal Items: users can only access items of their meals
create policy "Users can view own meal items" on public.meal_items
  for select using (
    exists (select 1 from public.meals where meals.id = meal_items.meal_id and meals.profile_id = auth.uid())
  );

create policy "Users can insert own meal items" on public.meal_items
  for insert with check (
    exists (select 1 from public.meals where meals.id = meal_items.meal_id and meals.profile_id = auth.uid())
  );

create policy "Users can update own meal items" on public.meal_items
  for update using (
    exists (select 1 from public.meals where meals.id = meal_items.meal_id and meals.profile_id = auth.uid())
  );

create policy "Users can delete own meal items" on public.meal_items
  for delete using (
    exists (select 1 from public.meals where meals.id = meal_items.meal_id and meals.profile_id = auth.uid())
  );

-- Food Corrections: user can view/insert own corrections
create policy "Users can view own corrections" on public.food_corrections
  for select using (auth.uid() = profile_id);

create policy "Users can insert own corrections" on public.food_corrections
  for insert with check (auth.uid() = profile_id);

-- Trigger to automatically create a profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.phone
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Storage Bucket Setup for Meal Photos
insert into storage.buckets (id, name, public)
values ('meal-images', 'meal-images', false)
on conflict (id) do nothing;

create policy "Users can upload their own meal images" on storage.objects
  for insert with check (
    bucket_id = 'meal-images' and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can view their own meal images" on storage.objects
  for select using (
    bucket_id = 'meal-images' and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete their own meal images" on storage.objects
  for delete using (
    bucket_id = 'meal-images' and auth.uid()::text = (storage.foldername(name))[1]
  );
