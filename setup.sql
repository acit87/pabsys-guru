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

-- 8. Kebenaran capaian (projek Supabase baharu tidak memberikannya secara automatik).
--    RLS di atas masih mengehadkan apa yang setiap pengguna boleh lihat dan ubah.
grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.kongsi to anon, authenticated;
grant insert, delete on public.kongsi to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.set_sesi(text) to authenticated;
grant execute on function public.minta_subjek(text[], text) to authenticated;

-- 9. SELEPAS anda mendaftar akaun sendiri di laman web, jalankan baris ini
--    (tukar email) untuk menjadikan akaun anda ADMIN:
-- update public.profiles set is_admin = true, aktif = true, produk = '{*}'
--   where email = 'email.anda@gmail.com';

-- 10. BAYARAN FPX (ToyyibPay) & PAKEJ PREMIUM SEKOLAH
--     Rekod bayaran hanya ditulis oleh Edge Function "bayar" (kunci service_role di pelayan).
--     Pengguna hanya boleh membaca bayaran sendiri; admin boleh membaca semua.
alter table public.profiles add column if not exists kod_sekolah text;

create table if not exists public.bayaran (
  id uuid primary key default gen_random_uuid(),
  pengguna uuid references auth.users on delete set null,
  email text, nama text,
  pakej text not null check (pakej in ('basic','premium')),
  produk text[] not null default '{}',
  sekolah text,
  amaun int not null,                      -- dalam sen (3500 = RM35.00)
  billcode text unique,
  status text not null default 'menunggu', -- menunggu | berjaya | gagal
  refno text,
  kod_sekolah text,
  dicipta timestamptz default now(),
  dibayar timestamptz
);
alter table public.bayaran enable row level security;
drop policy if exists "baca bayaran" on public.bayaran;
create policy "baca bayaran" on public.bayaran for select to authenticated using (pengguna = auth.uid() or public.is_admin());

create table if not exists public.sekolah (
  kod text primary key,
  nama text,
  tamat date not null,
  pembeli uuid references auth.users on delete set null,
  bayaran uuid,
  dicipta timestamptz default now()
);
alter table public.sekolah enable row level security;
drop policy if exists "baca sekolah" on public.sekolah;
create policy "baca sekolah" on public.sekolah for select to authenticated using (pembeli = auth.uid() or public.is_admin());

-- Guru sekolah Premium memasukkan kod sekolah untuk membuka SEMUA subjek (produk '*').
create or replace function public.guna_kod(k text) returns text
language plpgsql security definer set search_path = public as $$
declare s public.sekolah;
begin
  if auth.uid() is null then return 'Sila log masuk dahulu.'; end if;
  select * into s from public.sekolah where kod = upper(trim(k));
  if not found then return 'Kod sekolah tidak sah.'; end if;
  if s.tamat < current_date then return 'Kod sekolah ini telah tamat tempoh.'; end if;
  update public.profiles
     set aktif = true,
         produk = array(select distinct x from unnest(coalesce(produk, '{}') || '{*}'::text[]) x),
         tamat = greatest(coalesce(tamat, s.tamat), s.tamat),
         kod_sekolah = s.kod
   where id = auth.uid();
  return 'ok';
end $$;

grant select on public.bayaran to authenticated;
grant select on public.sekolah to authenticated;
grant execute on function public.guna_kod(text) to authenticated;
grant usage on schema public to service_role;
grant all on public.profiles, public.bayaran, public.sekolah to service_role;

-- =====================================================================
-- 11. KOD PROMO (PROMOTER / AFFILIATE) & STATISTIK PELAWAT
--     Jalankan bahagian ini sekali di Supabase › SQL Editor.
-- =====================================================================
create table if not exists public.promo (
  kod       text primary key check (kod = upper(kod)),
  promoter  text not null,                         -- nama promoter, cth: #mrzvlogs
  diskaun   int  not null default 0 check (diskaun between 0 and 90),  -- peratus potongan untuk pembeli
  aktif     boolean not null default true,
  dicipta   timestamptz not null default now()
);
alter table public.promo enable row level security;
drop policy if exists "admin urus promo" on public.promo;
create policy "admin urus promo" on public.promo for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Kod promo #mrzvlogs: potongan 5% untuk setiap pembelian
insert into public.promo (kod, promoter, diskaun) values ('MRZVLOGS', '#mrzvlogs', 5)
  on conflict (kod) do update set diskaun = excluded.diskaun, promoter = excluded.promoter, aktif = true;

alter table public.bayaran add column if not exists promo text;
alter table public.bayaran add column if not exists diskaun_sen int not null default 0;

-- Semak kod promo dari laman (tanpa mendedahkan senarai kod)
create or replace function public.semak_promo(k text) returns int
language sql stable security definer set search_path = public as $$
  select diskaun from public.promo where kod = upper(trim(k)) and aktif
$$;
grant execute on function public.semak_promo(text) to anon, authenticated;

-- Log lawatan: setiap kali laman dibuka. Identiti hanya direkod jika pelawat sudah log masuk.
create table if not exists public.lawatan (
  id       bigint generated always as identity primary key,
  masa     timestamptz not null default now(),
  laman    text,
  ref      text,            -- (simpanan; tidak digunakan)
  sumber   text,            -- laman asal (cth instagram.com, tiktok.com)
  peranti  text,            -- telefon / komputer
  sesi     text,            -- pengecam rawak pelayar (bukan identiti)
  pengguna uuid references auth.users(id) on delete set null,
  email    text
);
alter table public.lawatan enable row level security;
drop policy if exists "admin baca lawatan" on public.lawatan;
create policy "admin baca lawatan" on public.lawatan for select to authenticated using (public.is_admin());
create index if not exists lawatan_masa on public.lawatan (masa desc);

create or replace function public.catat_lawatan(laman text, ref text, sumber text, peranti text, sesi text) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into public.lawatan (laman, ref, sumber, peranti, sesi, pengguna, email)
  values (left(laman, 80), upper(left(nullif(trim(ref), ''), 30)), left(sumber, 80), left(peranti, 20), left(sesi, 40),
          auth.uid(), (select email from public.profiles where id = auth.uid()));
end $$;
grant execute on function public.catat_lawatan(text, text, text, text, text) to anon, authenticated;
grant select on public.lawatan, public.promo to authenticated;
grant insert, update, delete on public.promo to authenticated;
grant all on public.promo, public.lawatan to service_role;

-- =====================================================================
-- 12. BAYARAN TOUCH 'n GO eWALLET (QR) — disahkan secara manual oleh admin
--     status: menunggu (belum bayar) → semakan (pembeli hantar no. rujukan) → berjaya / gagal
-- =====================================================================
alter table public.bayaran add column if not exists kaedah text not null default 'fpx';

-- =====================================================================
-- 13. HAD PERANTI: akaun individu = 2 peranti serentak; akaun Premium sekolah = tiada had
--     (semakan Premium dibuat di auth.js: produk mengandungi '*')
-- =====================================================================
alter table public.profiles add column if not exists sesi_list text[] not null default '{}';
create or replace function public.set_sesi(s text) returns void
language sql security definer set search_path = public as $$
  update public.profiles
     set sesi = s,
         sesi_list = (array[s] || array_remove(coalesce(sesi_list, '{}'), s))[1:2]   -- simpan 2 peranti terkini
   where id = auth.uid()
$$;
grant execute on function public.set_sesi(text) to authenticated;

-- =====================================================================
-- 14. RESIT BAYARAN DuitNow QR (gambar resit dimuat naik oleh pembeli; hanya pembeli & admin boleh lihat)
-- =====================================================================
alter table public.bayaran add column if not exists resit text;
insert into storage.buckets (id, name, public, file_size_limit)
values ('resit', 'resit', false, 5242880)
on conflict (id) do nothing;
drop policy if exists "resit muat naik sendiri" on storage.objects;
create policy "resit muat naik sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'resit' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "resit kemas kini sendiri" on storage.objects;
create policy "resit kemas kini sendiri" on storage.objects for update to authenticated
  using (bucket_id = 'resit' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "resit baca" on storage.objects;
create policy "resit baca" on storage.objects for select to authenticated
  using (bucket_id = 'resit' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- =====================================================================
-- 15. ADMIN BOLEH PADAM REKOD BAYARAN UJIAN / BELUM BERJAYA
--     Rekod berstatus 'berjaya' TIDAK boleh dipadam (untuk keselamatan rekod jualan).
-- =====================================================================
drop policy if exists "admin padam bayaran" on public.bayaran;
create policy "admin padam bayaran" on public.bayaran for delete to authenticated
  using (public.is_admin() and status <> 'berjaya');
grant delete on public.bayaran to authenticated;
drop policy if exists "resit padam admin" on storage.objects;
create policy "resit padam admin" on storage.objects for delete to authenticated
  using (bucket_id = 'resit' and public.is_admin());

-- =====================================================================
-- 16. ADMIN BOLEH PADAM AKAUN PENGGUNA (satu atau pukal)
--     Akaun admin dan akaun sendiri tidak akan dipadam.
--     Profil dipadam bersama (cascade); rekod bayaran kekal tetapi tanpa pautan pengguna.
-- =====================================================================
create or replace function public.padam_pengguna(ids uuid[]) returns int
language plpgsql security definer set search_path = public, auth as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'Hanya admin boleh memadam pengguna.'; end if;
  delete from auth.users u
   where u.id = any(ids) and u.id <> auth.uid()
     and not exists (select 1 from public.profiles p where p.id = u.id and p.is_admin);
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.padam_pengguna(uuid[]) from public, anon;
grant execute on function public.padam_pengguna(uuid[]) to authenticated;

-- =====================================================================
-- 17. LUPA KATA LALUAN (permohonan disemak admin), RESET OLEH ADMIN,
--     DAN REKOD PERINGATAN BAYARAN
-- =====================================================================
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.permohonan (
  id        uuid primary key default gen_random_uuid(),
  jenis     text not null default 'reset',          -- reset kata laluan
  email     text not null,
  nama      text,
  telefon   text,
  pengguna  uuid references auth.users on delete set null,
  status    text not null default 'baru',           -- baru / selesai / tolak
  dicipta   timestamptz not null default now(),
  selesai   timestamptz
);
alter table public.permohonan enable row level security;
drop policy if exists "admin urus permohonan" on public.permohonan;
create policy "admin urus permohonan" on public.permohonan for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Pengguna (tanpa log masuk) menghantar permohonan lupa kata laluan. Had 3 kali sehari bagi setiap email.
create or replace function public.mohon_reset(p_email text, p_nama text, p_telefon text) returns text
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, ''))); n int;
begin
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(e) > 200 then return 'Email tidak sah.'; end if;
  if length(coalesce(p_telefon, '')) < 9 or length(p_telefon) > 20 then return 'Nombor telefon tidak sah.'; end if;
  select count(*) into n from public.permohonan where email = e and dicipta > now() - interval '1 day';
  if n >= 3 then return 'Permohonan anda sudah diterima. Sila tunggu admin menghubungi anda.'; end if;
  insert into public.permohonan (email, nama, telefon, pengguna)
  values (e, left(trim(p_nama), 120), left(trim(p_telefon), 20), (select id from public.profiles where lower(email) = e limit 1));
  return '';
end $$;
revoke all on function public.mohon_reset(text, text, text) from public;
grant execute on function public.mohon_reset(text, text, text) to anon, authenticated;

-- Admin menetapkan kata laluan sementara untuk pengguna.
create or replace function public.admin_reset_password(uid uuid, pw text) returns void
language plpgsql security definer set search_path = public, auth, extensions as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin.'; end if;
  if length(coalesce(pw, '')) < 8 then raise exception 'Kata laluan sekurang-kurangnya 8 aksara.'; end if;
  update auth.users set encrypted_password = extensions.crypt(pw, extensions.gen_salt('bf')), updated_at = now() where id = uid;
  if not found then raise exception 'Pengguna tidak dijumpai.'; end if;
  update public.profiles set sesi = null, sesi_list = '{}' where id = uid;   -- benarkan log masuk di mana-mana peranti
  update public.permohonan set status = 'selesai', selesai = now() where pengguna = uid and status = 'baru';
end $$;
revoke all on function public.admin_reset_password(uuid, text) from public, anon;
grant execute on function public.admin_reset_password(uuid, text) to authenticated;

-- Rekod peringatan bayaran dan tutup daripada senarai "Permohonan baru".
alter table public.profiles add column if not exists peringatan timestamptz;
alter table public.profiles add column if not exists peringatan_kali int not null default 0;
alter table public.profiles add column if not exists inbox_tutup boolean not null default false;

-- =====================================================================
-- 18. PERINGATAN BAYARAN AUTOMATIK MELALUI WHATSAPP
--     Perlu: bahagian 17, dan Edge Function "peringatan" sudah di-deploy.
--     Jadual: setiap hari jam 8:47 pagi (waktu Malaysia) = 00:47 UTC.
--     Kunci di bawah ialah anon key awam (sama seperti dalam auth.js) — bukan rahsia.
-- =====================================================================
create table if not exists public.wa_log (
  id       bigint generated always as identity primary key,
  pengguna uuid references auth.users on delete set null,
  telefon  text,
  jenis    text,                 -- peringatan / ujian
  status   text,                 -- dihantar / gagal
  ralat    text,
  dicipta  timestamptz not null default now()
);
alter table public.wa_log enable row level security;
drop policy if exists "admin baca wa_log" on public.wa_log;
create policy "admin baca wa_log" on public.wa_log for select to authenticated using (public.is_admin());

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('peringatan-bayaran') where exists (select 1 from cron.job where jobname = 'peringatan-bayaran');
select cron.schedule('peringatan-bayaran', '47 0 * * *', $$
  select net.http_post(
    url     := 'https://kzoijposfxekpahdyjqj.supabase.co/functions/v1/peringatan',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2lqcG9zZnhla3BhaGR5anFqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMjgxNzYsImV4cCI6MjExMTkwNDE3Nn0.7KNYo6FATk6bXNEHiKj3eyYItLOofNBmKdj63m0Pe7c"}'::jsonb,
    body    := '{"action":"jalan"}'::jsonb)
$$);

-- =====================================================================
-- 19. BENARKAN AKSES API KEPADA JADUAL BAHARU (permohonan, wa_log)
--     Projek Supabase baharu tidak lagi memberi akses automatik kepada jadual baharu.
--     RLS (hanya admin) masih menjaga data.
-- =====================================================================
grant select, insert, update, delete on public.permohonan to authenticated;
grant select on public.wa_log to authenticated;
grant usage, select on all sequences in schema public to authenticated;
notify pgrst, 'reload schema';
