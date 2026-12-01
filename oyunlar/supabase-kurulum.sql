-- Akıl Oyunları: çevrimiçi skor tablosu (Supabase > SQL Editor'da bir kez çalıştırın)
create table if not exists public.skorlar (
  id bigint generated always as identity primary key,
  oyun text not null check (oyun in ('sayi','klavye','renk','kelime','telefon','stroop','refleks')),
  ad text not null check (char_length(btrim(ad)) between 1 and 16),
  puan integer not null check (puan between 0 and 1000000),
  seviye integer not null default 0 check (seviye between 0 and 200),
  ms integer check (ms is null or ms between 50 and 5000),
  gun date check (gun is null or gun between current_date - 1 and current_date + 1),
  created_at timestamptz not null default now()
);
create index if not exists skorlar_oyun_puan on public.skorlar (oyun, puan desc);
create index if not exists skorlar_gun on public.skorlar (gun, oyun, puan desc);

alter table public.skorlar enable row level security;

-- Herkes okuyabilir, herkes yeni skor ekleyebilir; kimse değiştiremez veya silemez.
drop policy if exists "skor oku" on public.skorlar;
create policy "skor oku" on public.skorlar for select to anon, authenticated using (true);
drop policy if exists "skor ekle" on public.skorlar;
create policy "skor ekle" on public.skorlar for insert to anon, authenticated with check (true);
