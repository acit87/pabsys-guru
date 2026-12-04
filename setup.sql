-- =====================================================================
--  PABsys Guru — tetapan pangkalan data Supabase
--  Cara guna: Supabase › SQL Editor › New query › tampal semua › Run
-- =====================================================================

-- 1. Jadual profil pengguna (satu baris untuk setiap akaun)
create table if not exists public.profiles (
  id        uuid primary key references auth.users on delete cascade,
  nama      text,
  telefon   text,
  email     text,
  sekolah   text,
  aktif     boolean not null default false,   -- true selepas bayaran disahkan
  tamat     date,                             -- tarikh tamat langganan (kosong = tiada had)
  produk    text[] not null default '{}',     -- contoh: {rph,opr}
  is_admin  boolean not null default false,
  sesi      text,                             -- kod sesi untuk had satu peranti
  catatan   text,
  minta     text[] not null default '{}',     -- subjek yang dipohon semasa daftar
  minta_lain text,                            -- subjek lain yang diminta (teks bebas)
  dicipta   timestamptz not null default now()
);

-- (Untuk pemasangan lama) tambah lajur baharu jika belum ada
alter table public.profiles add column if not exists minta text[] not null default '{}';
alter table public.profiles add column if not exists minta_lain text;

alter table public.profiles enable row level security;

-- 2. Fungsi semak admin (security definer untuk elak gelung RLS)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- 3. Polisi: pengguna baca profil sendiri; admin baca & kemas kini semua
drop policy if exists "baca profil" on public.profiles;
create policy "baca profil" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "admin kemas kini" on public.profiles;
create policy "admin kemas kini" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- 4. Cipta profil secara automatik bila pengguna mendaftar
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nama, telefon, email, sekolah, minta, minta_lain)
  values (new.id, new.raw_user_meta_data->>'nama', new.raw_user_meta_data->>'telefon',
          new.email, new.raw_user_meta_data->>'sekolah',
          coalesce(array(select jsonb_array_elements_text(new.raw_user_meta_data->'minta')), '{}'),
          new.raw_user_meta_data->>'minta_lain');
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Simpan kod sesi (had satu peranti). Pengguna hanya boleh ubah lajur ini.
create or replace function public.set_sesi(s text) returns void
language sql security definer set search_path = public as $$
  update public.profiles set sesi = s where id = auth.uid()
$$;
grant execute on function public.set_sesi(text) to authenticated;

-- 6. Pengguna boleh memohon subjek tambahan (hanya lajur minta & minta_lain)
create or replace function public.minta_subjek(m text[], lain text) returns void
language sql security definer set search_path = public as $$
  update public.profiles set minta = m, minta_lain = lain where id = auth.uid()
$$;
grant execute on function public.minta_subjek(text[], text) to authenticated;

-- 7. eRPH yang dikongsi (pautan untuk Google Classroom). Sesiapa yang ada pautan boleh membaca;
--    hanya pelanggan aktif boleh mencipta, dan pemilik boleh memadam.
create table if not exists public.kongsi (
  id       text primary key,
  pemilik  uuid not null default auth.uid() references auth.users on delete cascade,
  data     jsonb not null,
  dicipta  timestamptz not null default now()
);
alter table public.kongsi enable row level security;
drop policy if exists "baca dengan pautan" on public.kongsi;
create policy "baca dengan pautan" on public.kongsi for select to anon, authenticated using (true);
drop policy if exists "pelanggan aktif cipta" on public.kongsi;
create policy "pelanggan aktif cipta" on public.kongsi for insert to authenticated
  with check (pemilik = auth.uid() and octet_length(data::text) < 300000
              and exists (select 1 from public.profiles p where p.id = auth.uid() and (p.aktif or p.is_admin)));
drop policy if exists "pemilik padam" on public.kongsi;
create policy "pemilik padam" on public.kongsi for delete to authenticated using (pemilik = auth.uid());
grant select on public.kongsi to anon;

-- 8. SELEPAS anda mendaftar akaun sendiri di laman web, jalankan baris ini
--    (tukar email) untuk menjadikan akaun anda ADMIN:
-- update public.profiles set is_admin = true, aktif = true, produk = '{mt1,bm2,bm4,psv2,opr}'
--   where email = 'email.anda@gmail.com';
