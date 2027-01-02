// =====================================================================
//  eRPH Guru — sistem log masuk & lesen
//  TETAPAN: isi 2 nilai di bawah selepas membuat projek Supabase
//  (Supabase › Project Settings › API › Project URL & anon public key)
// =====================================================================
const PAB_CONFIG = {
  url: 'https://kzoijposfxekpahdyjqj.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6b2lqcG9zZnhla3BhaGR5anFqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMjgxNzYsImV4cCI6MjExMTkwNDE3Nn0.7KNYo6FATk6bXNEHiKj3eyYItLOofNBmKdj63m0Pe7c',
  wa: '60198707176',          // nombor WhatsApp untuk pembayaran / sokongan
  jenama: 'eRPH Guru',
  harga: { basic: 35, basicAsal: 80, premium: 299 },   // RM; harga sebenar dikira semula di pelayan (Edge Function)
  // eJadual Waktu Sekolah: harga sebenar dikira di pelayan (fungsi SQL ejadual_cipta). Nilai di sini untuk paparan sahaja.
  ejadual: { kod: 'ejadual', nama: 'eJadual Waktu Sekolah', harga: 150, hargaAsal: 499 },
  // eBuku Pengurusan Sekolah: harga ditetapkan dalam admin.html (jadual ebuku_tetapan).
  ebuku: { kod: 'ebuku', nama: 'eBuku Pengurusan Sekolah' },
  // Senarai produk yang boleh dilanggan. Subjek RPH baharu ditambah di sini apabila siap.
  produk: {
    mt1: 'eRPH Matematik Tahun 1 (KP2027)',
    bm2: 'eRPH Bahasa Melayu Tahun 2',
    bm4: 'eRPH Bahasa Melayu Tahun 4',
    psv2: 'eRPH Pendidikan Seni Visual Tahun 2',
    mt2: 'eRPH Matematik Tahun 2', mt3: 'eRPH Matematik Tahun 3', mt4: 'eRPH Matematik Tahun 4', f5mt: 'eRPH Matematik Tingkatan 5',
    mt5: 'eRPH Matematik Tahun 5', mt6: 'eRPH Matematik Tahun 6',
    sn2: 'eRPH Sains Tahun 2', sn3: 'eRPH Sains Tahun 3', sn4: 'eRPH Sains Tahun 4',
    sn5: 'eRPH Sains Tahun 5', sn6: 'eRPH Sains Tahun 6',
    pra: 'eRPH Prasekolah', am1: 'eRPH Alam dan Manusia Tahun 1 (KP2027)',
    mo1: 'eRPH Pendidikan Moral Tahun 1', mo2: 'eRPH Pendidikan Moral Tahun 2', mo3: 'eRPH Pendidikan Moral Tahun 3',
    mz3: 'eRPH Pendidikan Muzik Tahun 3',
    kd1: 'eRPH Bahasa Kadazandusun Tahun 1', kd2: 'eRPH Bahasa Kadazandusun Tahun 2', kd3: 'eRPH Bahasa Kadazandusun Tahun 3',
    pi1: 'eRPH Pendidikan Islam Tahun 1', pi2: 'eRPH Pendidikan Islam Tahun 2', pi3: 'eRPH Pendidikan Islam Tahun 3', pi4: 'eRPH Pendidikan Islam Tahun 4', pi5: 'eRPH Pendidikan Islam Tahun 5', pi6: 'eRPH Pendidikan Islam Tahun 6',
    ba1: 'eRPH Bahasa Arab Tahun 1', ba2: 'eRPH Bahasa Arab Tahun 2', ba3: 'eRPH Bahasa Arab Tahun 3', ba4: 'eRPH Bahasa Arab Tahun 4', ba5: 'eRPH Bahasa Arab Tahun 5', ba6: 'eRPH Bahasa Arab Tahun 6',
    sj4: 'eRPH Sejarah Tahun 4', sj5: 'eRPH Sejarah Tahun 5', sj6: 'eRPH Sejarah Tahun 6',
    pj6: 'eRPH Pendidikan Jasmani Tahun 6', pk6: 'eRPH Pendidikan Kesihatan Tahun 6',
    mz6: 'eRPH Pendidikan Muzik Tahun 6', mz2: 'eRPH Pendidikan Muzik Tahun 2', mz5: 'eRPH Pendidikan Muzik Tahun 5',
    mo4: 'eRPH Pendidikan Moral Tahun 4', mo5: 'eRPH Pendidikan Moral Tahun 5',
    kd4: 'eRPH Bahasa Kadazandusun Tahun 4', kd5: 'eRPH Bahasa Kadazandusun Tahun 5', kd6: 'eRPH Bahasa Kadazandusun Tahun 6',
    pj1: 'eRPH Pendidikan Jasmani Tahun 1', pj2: 'eRPH Pendidikan Jasmani Tahun 2', pj3: 'eRPH Pendidikan Jasmani Tahun 3', pj4: 'eRPH Pendidikan Jasmani Tahun 4',
    pk2: 'eRPH Pendidikan Kesihatan Tahun 2', pk3: 'eRPH Pendidikan Kesihatan Tahun 3', pk4: 'eRPH Pendidikan Kesihatan Tahun 4',
    psv3: 'eRPH Pendidikan Seni Visual Tahun 3', psv4: 'eRPH Pendidikan Seni Visual Tahun 4', psv5: 'eRPH Pendidikan Seni Visual Tahun 5',
    rbt4: 'eRPH Reka Bentuk dan Teknologi Tahun 4', rbt5: 'eRPH Reka Bentuk dan Teknologi Tahun 5', rbt6: 'eRPH Reka Bentuk dan Teknologi Tahun 6',
    mo6: 'eRPH Pendidikan Moral Tahun 6', mz4: 'eRPH Pendidikan Muzik Tahun 4', pj5: 'eRPH Pendidikan Jasmani Tahun 5', pk5: 'eRPH Pendidikan Kesihatan Tahun 5',
    psv6: 'eRPH Pendidikan Seni Visual Tahun 6',
    bm1: 'eRPH Bahasa Melayu Tahun 1 (KP2027)', bm3: 'eRPH Bahasa Melayu Tahun 3',
    bm5: 'eRPH Bahasa Melayu Tahun 5', bm6: 'eRPH Bahasa Melayu Tahun 6',
    bi1: 'eRPH Bahasa Inggeris Tahun 1 (KP2027)', bi2: 'eRPH Bahasa Inggeris Tahun 2', bi3: 'eRPH Bahasa Inggeris Tahun 3',
    bi4: 'eRPH Bahasa Inggeris Tahun 4', bi5: 'eRPH Bahasa Inggeris Tahun 5', bi6: 'eRPH Bahasa Inggeris Tahun 6',
    ppk1: 'eRPH Pembentukan Karakter Tahun 1',   // 2027: Tahun 1 sahaja (Tahun 2–6 belum dilaksanakan)
    pmbm: 'eRPH Pemulihan Khas Bahasa Melayu', pmmt: 'eRPH Pemulihan Khas Matematik',
    cbm23: 'eRPH Kelas Cantum Bahasa Melayu Tahun 2 & 3', cbm45: 'eRPH Kelas Cantum Bahasa Melayu Tahun 4 & 5',
    cbi23: 'eRPH Kelas Cantum Bahasa Inggeris Tahun 2 & 3', cbi45: 'eRPH Kelas Cantum Bahasa Inggeris Tahun 4 & 5',
    cmt23: 'eRPH Kelas Cantum Matematik Tahun 2 & 3', cmt45: 'eRPH Kelas Cantum Matematik Tahun 4 & 5',
    cpi23: 'eRPH Kelas Cantum Pendidikan Islam Tahun 2 & 3', cpi45: 'eRPH Kelas Cantum Pendidikan Islam Tahun 4 & 5',
    cpj23: 'eRPH Kelas Cantum Pendidikan Jasmani Tahun 2 & 3', cpj45: 'eRPH Kelas Cantum Pendidikan Jasmani Tahun 4 & 5',
    cpk23: 'eRPH Kelas Cantum Pendidikan Kesihatan Tahun 2 & 3', cpk45: 'eRPH Kelas Cantum Pendidikan Kesihatan Tahun 4 & 5',
    cmz23: 'eRPH Kelas Cantum Pendidikan Muzik Tahun 2 & 3', cpsv45: 'eRPH Kelas Cantum Pendidikan Seni Visual Tahun 4 & 5',
    cpsv23: 'eRPH Kelas Cantum Pendidikan Seni Visual Tahun 2 & 3', csn23: 'eRPH Kelas Cantum Sains Tahun 2 & 3', csn45: 'eRPH Kelas Cantum Sains Tahun 4 & 5', csj45: 'eRPH Kelas Cantum Sejarah Tahun 4 & 5', crbt45: 'eRPH Kelas Cantum Reka Bentuk dan Teknologi Tahun 4 & 5'
  },
  // eOPR Sekolah: langganan berasingan (sekolah atau individu, harga sama). Harga sebenar dikira di pelayan (fungsi SQL eopr_harga).
  eopr: { kod: 'eopr', nama: 'eOPR Sekolah', harga: 90 },
  ppk: ['ppk1'],   // Program Pembentukan Karakter KP2027, dibuka dalam ppk.html
  pem: ['pmbm', 'pmmt'],
  cantum: ['cbm23', 'cbm45', 'cbi23', 'cbi45', 'cmt23', 'cmt45', 'csn23', 'csn45', 'cpi23', 'cpi45', 'csj45', 'crbt45', 'cpj23', 'cpj45', 'cpk23', 'cpk45', 'cmz23', 'cpsv23', 'cpsv45'],   // Kelas bercantum (SKM), dibuka dalam cantum.html   // Program Pemulihan Khas, dibuka dalam pemulihan.html
  bayar: { fpx: false, tng: true },   // SEMENTARA: ToyyibPay (FPX + DuitNow QR) diselenggara → guna DuitNow QR manual (TNG). Tukar balik kepada { fpx: true, tng: false } bila ToyyibPay pulih.
  rph: ['pra', 'bm1', 'bm2', 'bm3', 'bm4', 'bm5', 'bm6', 'bi1', 'bi2', 'bi3', 'bi4', 'bi5', 'bi6', 'mt1', 'mt2', 'mt3', 'mt4', 'mt5', 'mt6', 'am1', 'sn2', 'sn3', 'sn4', 'sn5', 'sn6', 'psv2', 'mo1', 'mo2', 'mo3', 'mz3', 'kd1', 'kd2', 'kd3', 'pi1', 'pi2', 'pi3', 'pi4', 'pi5', 'pi6', 'ba1', 'ba2', 'ba3', 'ba4', 'ba5', 'ba6', 'sj4', 'sj5', 'sj6', 'pj6', 'pk6', 'mz6', 'psv6', 'mo4', 'mo5', 'kd4', 'kd5', 'kd6', 'mz2', 'mz5', 'pj1', 'pj2', 'pj3', 'pj4', 'pk2', 'pk3', 'pk4', 'psv3', 'psv4', 'psv5', 'rbt4', 'mo6', 'mz4', 'rbt5', 'rbt6', 'pj5', 'pk5', 'f5mt']   // kod produk yang dibuka dalam rph.html
};

(function () {
  const ready = window.supabase && !PAB_CONFIG.url.includes('XXXX') && !PAB_CONFIG.key.includes('ISI_');
  const sb = ready ? window.supabase.createClient(PAB_CONFIG.url, PAB_CONFIG.key) : null;
  const SID = 'pab-sesi';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  const css = `
  html.pab-lock body>*:not(#pab-ov){visibility:hidden}
  #pab-ov{position:fixed;inset:0;z-index:99999;background:#1f4fd1;display:grid;place-items:center;padding:16px;font:16px/1.55 Inter,system-ui,sans-serif}
  #pab-ov .box{background:#fff;color:#141b2d;border-radius:22px;max-width:440px;width:100%;padding:28px;box-shadow:0 30px 60px -30px #0008}
  #pab-ov h2{font:900 26px Nunito,Inter,sans-serif;margin:0 0 8px}
  #pab-ov p{margin:0 0 14px;color:#4a5370}
  #pab-ov a.b,#pab-ov button{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;border-radius:14px;border:0;font:800 16px Nunito,Inter,sans-serif;cursor:pointer;text-decoration:none;margin-top:10px;background:#1f4fd1;color:#fff}
  #pab-ov a.w{background:#1f9e57}#pab-ov button.o{background:transparent;color:#141b2d;border:2px solid #dde3f0}
  .pab-bar{display:flex;align-items:center;gap:8px;background:#141b2d;color:#fff;border-radius:999px;padding:4px 4px 4px 12px;font:600 13px Inter,system-ui,sans-serif;white-space:nowrap;flex:none}
  .pab-bar span{max-width:160px;overflow:hidden;text-overflow:ellipsis}
  .pab-bar button{min-height:32px;border:0;border-radius:999px;padding:0 12px;background:#ffcf3f;color:#141b2d;font:800 13px Nunito,Inter,sans-serif;cursor:pointer}
  .pab-bar.in{margin-left:12px}
  .pab-bar.fx{position:fixed;right:12px;top:10px;z-index:9000;box-shadow:0 10px 24px -10px #0008}
  .pab-strip{display:flex;justify-content:flex-end;padding:6px 12px;background:#f8fafc;border-bottom:1px solid #e2e8f0}
  .pab-strip .pab-bar{font-size:12px}.pab-strip .pab-bar button{min-height:28px}
  @media print{.pab-bar,.pab-strip{display:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const overlay = html => { let o = document.getElementById('pab-ov'); if (!o) { o = document.createElement('div'); o.id = 'pab-ov'; document.body.appendChild(o); } o.innerHTML = `<div class="box">${html}</div>`; return o; };
  const unlock = () => { document.documentElement.classList.remove('pab-lock'); document.getElementById('pab-ov')?.remove(); };
  const waLink = t => 'https://wa.me/' + PAB_CONFIG.wa + (t ? '?text=' + encodeURIComponent(t) : '');

  async function user() { if (!sb) return null; const { data } = await sb.auth.getSession(); return data.session ? data.session.user : null; }
  async function profile() { const u = await user(); if (!u) return null; const { data } = await sb.from('profiles').select('*').eq('id', u.id).single(); return data || null; }
  // Aliran sekolah: 'biasa' (lalai) atau 'cantum'.
  //  - Kelas cantum: Tahun 1 & Tahun 6 penuh, Tahun 2–5 hanya RPH Kelas Cantum, + PPK, Pemulihan Khas, Prasekolah.
  //  - Kelas biasa : semua eRPH kecuali RPH Kelas Cantum.
  // Had ini hanya untuk Premium ('*') dan senarai belian; subjek yang dibeli satu-satu sentiasa dibuka.
  const jenis = k => /^f\d/.test(k) ? 'menengah' : /^c(bm|bi|mt|sn|pi|sj|rbt|pj|pk|mz|psv)\d\d$/.test(k) ? 'cantum' : /^ppk\d$|^pm(bm|mt)$|^pra$|^opr$/.test(k) ? 'umum' : 'tahun';
  const tahunOf = k => +((k.match(/(\d)$/) || [])[1] || 0);
  const aliranOf = p => (p && p.aliran === 'cantum') ? 'cantum' : 'biasa';
  function sesuai(aliran, k) { const j = jenis(k); if (j === 'umum') return true;
    if (j === 'menengah') return false;   // sekolah menengah: dibeli berasingan, tidak termasuk Premium sekolah rendah
    if (j === 'cantum') return aliran === 'cantum';
    if (aliran === 'cantum' && /^ba\d$/.test(k)) return false;   // Kelas cantum tiada Bahasa Arab
    return aliran === 'cantum' ? [1, 6].includes(tahunOf(k)) : true; }
  function access(p, produk) { if (!p) return false; if (p.is_admin) return true; const list = [].concat(produk || []), mine = p.produk || [];
    // eJadual: langganan berasingan (tidak dibuka oleh Premium eRPH '*'), dengan tarikh tamat sendiri
    if (list.includes('ejadual')) return mine.includes('ejadual') && (!p.ejadual_tamat || p.ejadual_tamat >= today());
    // eBuku: langganan berasingan, ikut tarikh tamat sendiri
    if (list.includes('ebuku')) return !!p.ebuku_tamat && p.ebuku_tamat >= today();
    // eOPR: langganan berasingan, ikut tarikh tamat sendiri, tiada had peranti
    if (list.includes('eopr')) return !!p.eopr_tamat && p.eopr_tamat >= today();
    if (!p.aktif || (p.tamat && p.tamat < today())) return false;
    if (!list.length) return true;
    return list.some(x => mine.includes(x) || (mine.includes('*') && sesuai(aliranOf(p), x))); }
  async function claim() { const s = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()); try { localStorage.setItem(SID, s); } catch (e) {} await sb.rpc('set_sesi', { s }); }
  // Halaman log masuk ikut produk: eJadual → ejadual.html, eBuku → ebuku.html, lain-lain → index.html
  const loginPage = () => /ejadual/i.test(location.pathname) ? 'ejadual.html' : /ebuku/i.test(location.pathname) ? 'ebuku.html' : /eopr/i.test(location.pathname) ? 'eopr.html' : 'index.html';
  async function logout() { if (sb) await sb.auth.signOut({ scope: 'local' });   // peranti ini sahaja
    try { localStorage.removeItem(SID); } catch (e) {} location.href = loginPage(); }
  function watch() {
    setInterval(async () => { const p = await profile(); let mine = null; try { mine = localStorage.getItem(SID); } catch (e) {}
      if (!p) return logout();
      // Individu: 2 peranti serentak (2 sesi terkini). Premium sekolah ('*') dan admin: tiada had.
      const list = (p.sesi_list && p.sesi_list.length) ? p.sesi_list : (p.sesi ? [p.sesi] : []);
      if (!p.is_admin && !(p.produk || []).includes('*') && list.length && mine && !list.includes(mine)) { await sb.auth.signOut({ scope: 'local' }); document.documentElement.classList.add('pab-lock');
        overlay(`<h2>Akaun digunakan di peranti lain</h2><p>Akaun ini telah log masuk di peranti lain, jadi sesi di peranti ini ditamatkan. Sila log masuk semula untuk meneruskan.</p><a class="b" href="${loginPage()}">Log masuk semula</a>`); }
    }, 60000);
  }

  // Dipanggil oleh rph.html / opr.html
  async function gate(produk) {
    document.documentElement.classList.add('pab-lock');
    if (!sb) { overlay(`<h2>Tetapan belum lengkap</h2><p>Isi <b>url</b> dan <b>key</b> Supabase dalam fail auth.js. Rujuk PANDUAN.md.</p>`); return null; }
    overlay('<h2>Memeriksa akses…</h2><p>Sila tunggu sebentar.</p>');
    const p = await profile();
    const EJ = [].concat(produk).includes('ejadual'), EB = [].concat(produk).includes('ebuku'), EO = [].concat(produk).includes('eopr');
    const LAMAN = EJ ? 'ejadual.html' : EB ? 'ebuku.html' : EO ? 'eopr.html' : 'index.html';
    if (!p) { location.href = LAMAN + '?next=' + encodeURIComponent(location.pathname.split('/').pop()); return null; }
    if (EO && !access(p, produk)) {
      const daftar = (p.minta || []).includes('eopr'), tamat = p.eopr_tamat && p.eopr_tamat < today();
      overlay(tamat ? `<h2>Langganan eOPR tamat</h2><p>Langganan akaun <b>${esc(p.email)}</b> tamat pada ${esc(p.eopr_tamat)}. Langgan semula untuk meneruskan.</p><a class="b w" href="${LAMAN}">Langgan semula</a><button class="o" type="button" id="pab-out">Log keluar</button>`
        : daftar ? `<h2>Anda sudah mendaftar</h2><p>Tunggu diaktifkan admin. Akaun: <b>${esc(p.email)}</b>. Jika belum membayar, buka halaman eOPR untuk bayaran.</p><a class="b" href="${LAMAN}">Halaman eOPR</a><button class="o" type="button" id="pab-out">Log keluar</button>`
        : `<h2>eOPR belum dilanggan</h2><p>Akaun <b>${esc(p.email)}</b> belum melanggan eOPR Sekolah.</p><a class="b w" href="${LAMAN}">Langgan eOPR</a><button class="o" type="button" id="pab-out">Log keluar</button>`);
      document.getElementById('pab-out').onclick = logout; return null;
    }
    if (!access(p, produk)) {
      // Pembeli modul lain (cth. Kelas Cantum sahaja) yang terbuka halaman salah: bawa terus ke modul yang dibeli
      if (!EJ && !EB) {
        const here = location.pathname.split('/').pop() || 'index.html';
        const MOD = [['cantum.html', PAB_CONFIG.cantum], ['rph.html', PAB_CONFIG.rph], ['ppk.html', PAB_CONFIG.ppk], ['pemulihan.html', PAB_CONFIG.pem]];
        const ada = MOD.filter(([pg, ks]) => pg !== here && ks && ks.length && access(p, ks));
        if (ada.length === 1) { location.replace(ada[0][0]); return null; }
        if (ada.length > 1) {
          const NM = {'cantum.html':'RPH Kelas Cantum', 'rph.html':'eRPH Kelas biasa', 'ppk.html':'Pembentukan Karakter', 'pemulihan.html':'RPH Pemulihan Khas'};
          overlay(`<h2>Pilih modul anda</h2><p>Akaun <b>${esc(p.email)}</b> aktif untuk modul berikut:</p>${ada.map(([pg]) => `<a class="b w" href="${pg}">${NM[pg]}</a>`).join('')}<a class="b" href="index.html">Kembali ke akaun saya</a>`);
          return null;
        }
      }
      const nm = EJ ? PAB_CONFIG.ejadual.nama : EB ? PAB_CONFIG.ebuku.nama : [].concat(produk).length > 1 ? 'mana-mana subjek RPH' : (PAB_CONFIG.produk[produk] || produk);
      const tm = EJ ? p.ejadual_tamat : EB ? p.ebuku_tamat : p.tamat;
      overlay(`<h2>Akses belum aktif</h2><p>Akaun <b>${esc(p.email)}</b> belum mempunyai akses kepada <b>${esc(nm)}</b>${tm && tm < today() ? ' (langganan tamat ' + esc(tm) + ')' : ''}. ${EJ ? 'Langgan eJadual untuk mengaktifkannya.' : EB ? 'Langgan eBuku untuk mengaktifkannya.' : 'Langgan subjek ini untuk mengaktifkannya.'}</p>
      <a class="b w" href="${EJ || EB ? LAMAN : 'index.html#langgan'}">Langgan sekarang</a>
      <a class="b" href="${LAMAN}">Kembali ke akaun saya</a><button class="o" type="button" id="pab-out">Log keluar</button>`);
      document.getElementById('pab-out').onclick = logout; return null;
    }
    unlock();
    // Butang "Kelas biasa | Kelas cantum": tunjuk hanya modul yang dibeli pengguna
    document.querySelectorAll('.mode').forEach(m => {
      const lk = [...m.querySelectorAll('a')];
      lk.forEach(a => { const pg = (a.getAttribute('href') || '').split('?')[0];
        const ks = pg === 'rph.html' ? PAB_CONFIG.rph : pg === 'cantum.html' ? PAB_CONFIG.cantum : null;
        if (ks && !access(p, ks)) a.hidden = true;
        if (pg === 'rph.html' && !p.is_admin && (p.produk || []).includes('*') && aliranOf(p) === 'cantum') a.textContent = 'Tahun 1 & 6'; });
      if (lk.filter(a => !a.hidden).length < 2) m.hidden = true; });
    const bar = document.createElement('div'); bar.className = 'pab-bar'; bar.innerHTML = `<span>${esc(p.nama || p.email)}</span><button type="button">Log keluar</button>`; bar.querySelector('button').onclick = logout; bar.title = p.email || '';
    // Letak di bar navigasi atas (kanan) jika ada; jika tiada, terapung di kanan atas.
    const host = [...document.querySelectorAll('body > nav, body > header, nav, header, .topbar, .top')].find(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.top < 40 && r.height > 30 && r.height < 140 && cs.display !== 'none'; });
    const row = host && ([...host.querySelectorAll('*')].find(e => { const cs = getComputedStyle(e); return cs.display === 'flex' && e.children.length > 1 && e.getBoundingClientRect().width > host.getBoundingClientRect().width * 0.6; }) || host);
    if (row && innerWidth >= 760) { bar.classList.add('in'); row.appendChild(bar); }
    else if (host) { const s = document.createElement('div'); s.className = 'pab-strip'; s.appendChild(bar); host.after(s); }
    else { bar.classList.add('fx'); document.body.appendChild(bar); }
    // eOPR boleh dibuka di semua peranti; produk lain kekal dengan had peranti sedia ada
    if (!EO) { let ada = null; try { ada = localStorage.getItem(SID); } catch (e) {} if (!ada) await claim(); watch(); }
    return p;
  }

  // Statistik pelawat: satu rekod setiap kali laman dibuka. Identiti hanya jika pelawat sudah log masuk.
  (async () => { if (!sb) return;
    let sesi = ''; try { sesi = sessionStorage.getItem('pab-v') || ''; if (!sesi) { sesi = Math.random().toString(36).slice(2, 12); sessionStorage.setItem('pab-v', sesi); } } catch (e) {}
    let sumber = ''; try { const h = document.referrer ? new URL(document.referrer).hostname : ''; sumber = h && h !== location.hostname ? h.replace(/^www\./, '') : ''; } catch (e) {}
    try { await sb.auth.getSession(); await sb.rpc('catat_lawatan', { laman: location.pathname.split('/').pop() || 'index.html', ref: '', sumber, peranti: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'telefon' : 'komputer', sesi }); } catch (e) {}
  })();

  window.PAB = { sb, ready, user, profile, access, sesuai, aliranOf, jenis, claim, logout, gate, overlay, unlock, esc, waLink, today, config: PAB_CONFIG };
})();
