# PABsys Guru: panduan pemasangan

Pakej ini mengandungi versi jualan **RPH Pintar 2027** dan **Guru Satu Klik**, lengkap dengan log masuk, pendaftaran dan halaman admin. Ia dihoskan di laman web anda sendiri (GitHub Pages), jadi pembeli tidak nampak claude.ai.

## Kandungan fail

| Fail | Fungsi |
|---|---|
| `index.html` | Halaman log masuk, daftar akaun dan "Akaun saya" |
| `rph.html` | RPH Pintar 2027. Hanya subjek yang dilanggan akan dipaparkan |
| `opr.html` | Guru Satu Klik (hanya untuk akaun yang ada akses `opr`) |
| `admin.html` | Halaman admin untuk mengaktifkan pembeli |
| `lihat.html` | Paparan eRPH yang dikongsi (dibuka tanpa log masuk, untuk Google Classroom) |
| `auth.js` | Tetapan Supabase dan sistem kawalan akses |
| `setup.sql` | Skrip untuk menyediakan pangkalan data |

## Langkah 1: Sediakan Supabase (percuma, lebih kurang 10 minit)

1. Daftar di **supabase.com** dan tekan **New project**. Pilih region **Singapore**, kemudian simpan kata laluan pangkalan data.
2. Buka **SQL Editor › New query**, tampal semua isi `setup.sql`, kemudian tekan **Run**.
3. Buka **Project Settings › API**, kemudian salin:
   - **Project URL** (contoh: `https://abcd1234.supabase.co`)
   - **anon public key**
4. Buka `auth.js` dan isi kedua-dua nilai itu pada `url` dan `key`.
5. *(Pilihan)* Di **Authentication › Sign In / Providers › Email**, matikan **Confirm email** supaya pembeli boleh terus log masuk selepas mendaftar tanpa perlu mengesahkan email.

> Anon key memang selamat dimasukkan dalam laman web. Data dilindungi oleh polisi keselamatan (RLS) dalam `setup.sql`.

## Langkah 2: Naikkan ke GitHub Pages

1. Di GitHub (akaun **firdausmoktar-eng**), buat repo baharu bernama `pabsys-guru` (Public).
2. Tekan **Add file › Upload files**, kemudian seret semua fail daripada pakej ini dan tekan **Commit**.
3. Buka **Settings › Pages**, pilih **Deploy from a branch**, kemudian pilih branch `main` dan folder `/ (root)`, dan tekan **Save**.
4. Selepas 1–2 minit, laman anda siap di: `https://firdausmoktar-eng.github.io/pabsys-guru/`
5. Di Supabase, buka **Authentication › URL Configuration** dan isi alamat di atas pada **Site URL**.

## Langkah 3: Jadikan akaun anda admin

1. Buka laman anda dan **daftar akaun** menggunakan email anda sendiri.
2. Di Supabase SQL Editor, jalankan arahan ini (tukar email):
   ```sql
   update public.profiles set is_admin = true, aktif = true, produk = '{rph,opr}'
   where email = 'email.anda@gmail.com';
   ```
3. Log masuk semula. Butang **Halaman admin** kini akan kelihatan.

## Cara menjual

1. Semasa **mendaftar akaun**, pembeli memilih subjek yang ingin dilanggan, dan boleh menulis subjek lain yang belum ada (contoh: "Sains Tahun 5"). Akaun baharu belum aktif secara automatik.
2. Pembeli tekan **"Bayar & aktifkan melalui WhatsApp"**, dan mesej yang mengandungi senarai subjek serta email akaunnya terus dihantar kepada anda.
3. Selepas bayaran diterima, buka **admin.html** dan cari pembeli itu. Permohonannya dipaparkan di bawah nama (contoh: *Minta: BM4, MT1, Sains Tahun 5*). Kemudian:
   - tekan **Aktifkan seperti diminta** (subjek yang dipohon dibuka sehingga 31 Disember), atau
   - tandakan produk secara manual, tetapkan tarikh tamat, dan tekan **Simpan**.
4. Pembeli boleh terus menggunakan sistem, dan hanya subjek yang dibayar akan dipaparkan.
5. Pembeli boleh memohon subjek tambahan bila-bila masa di halaman **Akaun saya › Mohon subjek tambahan**.

### Kod produk

| Kod | Produk |
|---|---|
| `mt1` | RPH Matematik Tahun 1 (KP2027) |
| `bm2` | RPH Bahasa Melayu Tahun 2 |
| `bm4` | RPH Bahasa Melayu Tahun 4 |
| `psv2` | RPH Pendidikan Seni Visual Tahun 2 |
| `opr` | Guru Satu Klik (OPR & Analisis) |

### Menambah subjek baharu (atas permintaan)

Apabila subjek baharu siap, misalnya Sains Tahun 5, dua perkara dikemas kini: data subjek dalam `rph.html`, dan senarai `produk` serta `rph` dalam `auth.js` (contoh: `sn5: 'RPH Sains Tahun 5'`). Muat naik kedua-dua fail itu ke GitHub, dan subjek tersebut boleh terus diaktifkan di halaman admin.

## RPH setahun dalam Word

Dalam RPH Pintar, buka tab **RPH setahun & RPT**, pilih hari subjek itu diajar, kemudian tekan **Muat turun RPH setahun (.docx)**. Fail itu mengandungi muka depan (dengan ruang tandatangan guru, ketua panitia dan guru besar), RPT 2027, dan satu RPH untuk setiap hari mengajar sepanjang tahun. Contohnya, Matematik Tahun 1 yang diajar 5 hari seminggu menghasilkan lebih kurang 190 RPH. Fail ini boleh dibuka dan disunting dalam Microsoft Word, Google Docs atau WPS.

## Kongsi eRPH ke Google Classroom

Dalam RPH Pintar, tekan **Kongsi ke Classroom**, pilih **RPH ini** atau **RPH seminggu**, kemudian tekan **Jana pautan**. Sistem menyimpan eRPH itu dan memberikan pautan pendek (contoh: `.../lihat.html?id=Ab3dEf9hJk`), dengan butang:
- **Kongsi ke Google Classroom**, yang membuka Classroom dengan pautan itu siap dilampirkan
- **WhatsApp** dan **Salin pautan**, untuk dihantar kepada pentadbir atau ketua panitia

Sesiapa yang ada pautan boleh membaca dan mencetak eRPH itu tanpa log masuk, tetapi hanya pelanggan aktif boleh mencipta pautan.

> Jika anda sudah menjalankan `setup.sql` sebelum ini, jalankan semula fail terbaharu untuk menambah jadual `kongsi`.

## Refleksi

Setiap RPH (harian, PDF, Word setahun dan eRPH yang dikongsi) mengandungi ruangan refleksi yang lengkap: pencapaian objektif (☐ Tercapai / Separa / Tidak), bilangan murid yang menguasai objektif, tindakan susulan, pengayaan, dan sebab PdP ditangguhkan (mesyuarat, kursus, program sekolah, cuti atau lain-lain). Untuk Tahun 1 KP2027, bilangan murid bagi setiap tahap penguasaan TP1 hingga TP3 juga disediakan.

## Perlindungan yang ada

- Hanya akaun yang **aktif**, **belum tamat** dan **ada akses produk** boleh membuka sistem.
- **Satu akaun untuk satu peranti pada satu masa.** Jika kata laluan dikongsi dan orang lain log masuk, peranti pertama akan terkeluar dalam masa 1 minit.
- Butang **Reset sesi** di halaman admin membolehkan pembeli yang bertukar telefon untuk log masuk semula.

## Perkara yang perlu diketahui

- Ini perlindungan di sebelah pelayar. Ia cukup untuk menghalang pengguna biasa, tetapi orang yang mahir teknikal masih boleh melihat kod HTML kerana repo GitHub Pages bersifat awam. Untuk perlindungan yang lebih kukuh, data kurikulum boleh dipindahkan ke Supabase supaya hanya akaun aktif yang dapat memuatkannya.
- Pelan percuma Supabase cukup untuk ratusan pengguna. Projek yang tidak digunakan selama 7 hari mungkin dijeda, dan boleh diaktifkan semula di papan pemuka Supabase.
- Anda boleh menyambungkan domain sendiri (contoh `pabsys.my`) di **Settings › Pages › Custom domain**.
