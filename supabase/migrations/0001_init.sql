-- MyStyle 초기 스키마: 프로필(신체 정보), 코디 기록, 옷장, 하루 사용량, 이미지 저장소
-- 모든 데이터는 로그인한 본인 것만 읽고 쓸 수 있다 (RLS).

-- 1. 공용: updated_at 자동 갱신
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. profiles — 사용자당 1행. 성별·키·몸무게 필수, 나머지 선택(NULL)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  gender text not null check (gender in ('male', 'female')),
  height numeric not null check (height between 50 and 250),
  weight numeric not null check (weight between 10 and 300),
  shoulder_width numeric check (shoulder_width between 25 and 70),
  thigh numeric check (thigh between 40 and 200),
  chest numeric check (chest between 60 and 200),
  waist numeric check (waist between 50 and 250),
  arm numeric check (arm between 15 and 60),
  shoe_size integer check (shoe_size between 200 and 320),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using ((select auth.uid()) = id);

-- 3. coordi_history — AI 코디 결과
create table public.coordi_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  place_name text not null check (char_length(place_name) between 1 and 120),
  category_name text not null default '일반 장소',
  place_lat double precision,
  place_lng double precision,
  recommendation jsonb not null,
  body_snapshot jsonb not null,
  image_path text,
  created_at timestamptz not null default now()
);

create index coordi_history_user_created_idx on public.coordi_history (user_id, created_at desc);

alter table public.coordi_history enable row level security;

create policy "coordi_select_own" on public.coordi_history
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "coordi_insert_own" on public.coordi_history
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "coordi_update_own" on public.coordi_history
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "coordi_delete_own" on public.coordi_history
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 4. wardrobe_items — 옷장
create table public.wardrobe_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  feature text not null default '',
  category text not null check (category in ('상의', '하의', '신발', '기타')),
  original_image_path text,
  product_image_path text,
  created_at timestamptz not null default now()
);

create index wardrobe_items_user_created_idx on public.wardrobe_items (user_id, created_at desc);

alter table public.wardrobe_items enable row level security;

create policy "wardrobe_select_own" on public.wardrobe_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "wardrobe_insert_own" on public.wardrobe_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "wardrobe_update_own" on public.wardrobe_items
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "wardrobe_delete_own" on public.wardrobe_items
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 5. usage_counters — AI 하루 사용량 (직접 접근 불가, consume_quota로만 증가)
create table public.usage_counters (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('coordinate', 'scan')),
  day date not null,
  count integer not null default 0,
  primary key (user_id, kind, day)
);

alter table public.usage_counters enable row level security;

create policy "usage_select_own" on public.usage_counters
  for select to authenticated using ((select auth.uid()) = user_id);

-- 한 번 사용을 기록하고, 오늘(KST) 사용량이 상한 이내면 true. 초과면 기록하지 않고 false.
-- 상한은 함수 안에 고정 (클라이언트가 바꿀 수 없게): coordinate 20, scan 30
create or replace function public.consume_quota(p_kind text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_day date := (now() at time zone 'Asia/Seoul')::date;
  v_limit integer;
  v_count integer;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;
  v_limit := case p_kind when 'coordinate' then 20 when 'scan' then 30 else null end;
  if v_limit is null then
    raise exception 'invalid kind';
  end if;

  insert into public.usage_counters as u (user_id, kind, day, count)
  values (v_uid, p_kind, v_day, 1)
  on conflict (user_id, kind, day) do update set count = u.count + 1
  returning u.count into v_count;

  if v_count > v_limit then
    update public.usage_counters
      set count = count - 1
      where user_id = v_uid and kind = p_kind and day = v_day;
    return false;
  end if;
  return true;
end;
$$;

revoke all on function public.consume_quota(text) from public, anon;
grant execute on function public.consume_quota(text) to authenticated;

-- 6. Storage — 비공개 버킷, {user_id}/파일 경로만 본인 접근
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('coordi-images', 'coordi-images', false, 10485760, array['image/png', 'image/jpeg', 'image/webp']),
  ('wardrobe-images', 'wardrobe-images', false, 10485760, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy "images_select_own" on storage.objects
  for select to authenticated
  using (bucket_id in ('coordi-images', 'wardrobe-images') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "images_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('coordi-images', 'wardrobe-images') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "images_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id in ('coordi-images', 'wardrobe-images') and (storage.foldername(name))[1] = (select auth.uid())::text);
