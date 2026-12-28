/* UMKM Protect - prototipe klikabel (HTML/CSS/JS murni, tanpa framework).
   Semua data berasal dari isian pengguna dan disimpan dalam satu objek state (localStorage).
   Teks dari pengguna SELALU lewat esc() sebelum masuk innerHTML. */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
/* ICON() berasal dari icons.js; dijaga agar layar tetap tampil bila file itu gagal dimuat */
const I = (n, s = 24, c = '') => (typeof ICON === 'function' ? ICON(n, s, c) : '');

/* ---------- data statis ---------- */
const P = {
  basic:   { n: 'Basic Protection',   harga: 150000, aset: 50000000, admin: 2, b1: 'Perlindungan aset usaha hingga Rp 50 juta',  b2: 'Konsultasi gratis' },
  premium: { n: 'Premium Protection', harga: 300000, aset: 100000000, admin: 1, b1: 'Perlindungan aset usaha hingga Rp 100 juta', b2: 'Layanan prioritas' },
  vip:     { n: 'VIP Protection',     harga: 450000, aset: 200000000, admin: 0, b1: 'Perlindungan aset usaha hingga Rp 200 juta', b2: 'Pendampingan bisnis VIP' }
};
const METODE = [['QRIS', 'qris'], ['GoPay', 'gopay'], ['DANA', 'dana'], ['Transfer Bank', 'bank'], ['Kartu Debit/Kredit', 'card']];
const JENIS_USAHA = ['Kuliner dan Minuman', 'Toko Kelontong dan Ritel', 'Jasa', 'Fashion dan Kerajinan', 'Pertanian dan Perikanan', 'Manufaktur dan Produksi'];
const SKALA = ['Usaha Mikro', 'Usaha Kecil', 'Usaha Menengah'];
const JENIS_KLAIM = ['Kebakaran', 'Banjir atau bencana alam', 'Kerusakan atau kehancuran aset', 'Pencurian', 'Lainnya'];
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/* ---------- helper murni (diuji oleh selfcheck.js di scratchpad) ---------- */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = n => 'Rp ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pad = (n, l = 2) => String(n).padStart(l, '0');
function addMonths(d, n) {
  // tanggal dijepit ke hari terakhir bulan tujuan: 31 Jan + 1 bln = 28/29 Feb, 29 Feb + 12 bln = 28 Feb
  const r = new Date(d.getFullYear(), d.getMonth() + n, 1, d.getHours(), d.getMinutes());
  r.setDate(Math.min(d.getDate(), new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
  return r;
}
const fmtTgl = d => `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
const fmtWaktu = d => `${fmtTgl(d)}, ${pad(d.getHours())}.${pad(d.getMinutes())}`;
const ymd = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const isoTgl = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dariIsoTgl = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const selisihHari = (a, b) => Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
const validIso = s => typeof s === 'string' && !isNaN(new Date(s));

/* validator: kembalikan pesan galat, atau '' bila valid */
const V = {
  nama: v => v.trim() ? '' : 'Nama lengkap wajib diisi.',
  hp: v => /^\d{9,15}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Nomor HP harus berisi 9–15 angka.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Masukkan email yang valid, mis. nama@email.com.',
  pass: v => v.length >= 6 ? '' : 'Password minimal 6 karakter.',
  wajib: label => v => String(v).trim() ? '' : `${label} wajib diisi.`,
  centang: msg => v => v ? '' : msg,
  tglLalu: v => !v ? 'Tanggal kejadian wajib diisi.' : v > isoTgl(new Date()) ? 'Tanggal kejadian tidak boleh di masa depan.' : '',
  desk: v => v.trim().length >= 10 ? '' : 'Ceritakan kejadian minimal 10 karakter.',
  nik: v => /^\d{16}$/.test(v.replace(/\s/g, '')) ? '' : 'NIK harus 16 angka.',
  rek: v => /^\d{8,18}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Nomor rekening harus berisi 8–18 angka.'
};

/* klaim: seleksi dokumen paling lama 3x24 jam sejak dikirim */
const BATAS_SELEKSI = 72 * 36e5;
/* waktu dinyatakan lolos (Date), atau null bila masih diseleksi; k.lolos diisi tombol simulasi */
function lolosPada(k, now = new Date()) {
  if (k.lolos) return new Date(k.lolos);
  const batas = new Date(new Date(k.dikirim).getTime() + BATAS_SELEKSI);
  return now >= batas ? batas : null;
}
/* NIK dan nomor rekening tidak disimpan utuh di browser */
const samarkan = v => { const d = v.replace(/\D/g, ''); return '•'.repeat(Math.max(d.length - 4, 0)) + d.slice(-4); };

/* ---------- state (password, OTP, dan foto KTP/selfie TIDAK pernah disimpan) ---------- */
const KEY = 'umkm-protect-v1';
const blank = () => ({
  akun: { nama: '', hp: '', email: '' },
  usaha: { nama: '', jenis: '', alamat: '', skala: '' },
  paket: '', metode: '', bayar: [], polis: null, klaim: null
});
/* baca data tersimpan; tiap bagian diperiksa agar data rusak tidak membuat layar error */
function load(raw) {
  const s = blank();
  try {
    const d = JSON.parse(raw || 'null');
    if (!d || typeof d !== 'object') return s;
    for (const g of ['akun', 'usaha']) for (const k in s[g]) if (typeof d[g]?.[k] === 'string') s[g][k] = d[g][k];
    if (P[d.paket]) s.paket = d.paket;
    if (METODE.some(m => m[0] === d.metode)) s.metode = d.metode;
    if (Array.isArray(d.bayar)) s.bayar = d.bayar.filter(b => b && validIso(b.tgl) && Number.isFinite(b.jumlah) && typeof b.metode === 'string' && P[b.paket]);
    const p = d.polis;
    if (p && P[p.paket] && validIso(p.mulai) && typeof p.no === 'string') s.polis = { no: p.no, mulai: p.mulai, paket: p.paket };
    const k = d.klaim;
    if (k && typeof k.jenis === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k.tgl) && validIso(k.dikirim)) {
      s.klaim = { jenis: k.jenis, tgl: k.tgl, desk: String(k.desk ?? ''), dok: String(k.dok ?? ''), dikirim: k.dikirim };
      if (validIso(k.lolos)) s.klaim.lolos = k.lolos;
      const r = k.penerima;
      if (r && validIso(r.dikirim) && ['nama', 'nik', 'ident', 'bank', 'rek'].every(f => typeof r[f] === 'string'))
        s.klaim.penerima = { nama: r.nama, nik: r.nik, ident: r.ident, bank: r.bank, rek: r.rek, dikirim: r.dikirim };
    }
  } catch (e) { /* JSON rusak: mulai dari kosong */ }
  return s;
}
let S = blank();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage tidak tersedia: prototipe tetap jalan */ } }

const namaDepan = () => S.akun.nama.trim().split(/\s+/)[0] || '';
const inisial = () => S.akun.nama.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const polisAktif = () => (S.polis && P[S.polis.paket] ? S.polis : null);
const berlakuSampai = p => addMonths(new Date(p.mulai), 12);
const lastBayar = () => S.bayar[S.bayar.length - 1] || null;
const jatuhTempo = () => { const b = lastBayar(); return b ? addMonths(new Date(b.tgl), 1) : null; };
/* admin memotong dana perlindungan yang diterima, bukan menambah premi */
const danaDiterima = p => p.aset * (100 - p.admin) / 100;
const teksAdmin = p => (p.admin ? `Potongan admin ${p.admin}%: dana diterima maks. ${rp(danaDiterima(p))}` : `Tanpa potongan admin: dana diterima penuh ${rp(p.aset)}`);
const total = () => (P[S.paket] ? P[S.paket].harga : 0);
const kurangData = () => !S.akun.nama ? 'akun' : !S.usaha.nama ? 'usaha' : '';

/* catat pembayaran nyata; kembalikan pesan galat atau '' */
function bayar(now = new Date()) {
  if (!P[S.paket]) return 'Pilih paket asuransi terlebih dahulu.';
  const kurang = kurangData();
  if (kurang) return kurang === 'akun' ? 'Lengkapi data akun terlebih dahulu.' : 'Lengkapi profil usaha terlebih dahulu.';
  if (!S.metode) return 'Pilih metode pembayaran terlebih dahulu.';
  const tgl = now.toISOString();
  // polis baru dibuat pada pembayaran pertama atau saat paket diganti; pembayaran berikutnya = premi bulanan
  if (!polisAktif() || S.polis.paket !== S.paket) S.polis = { no: `${ymd(now)}-${pad(S.bayar.length + 1, 3)}`, mulai: tgl, paket: S.paket };
  S.bayar.push({ tgl, jumlah: total(), metode: S.metode, paket: S.paket });
  save();
  return '';
}

/* ---------- potongan UI ---------- */
const SB = () => `<div class="sb" aria-hidden="true"><span>9:41</span><span class="sb-ic">${I('signal', 18)}${I('wifi', 16)}${I('battery', 24)}</span></div>`;
const BTN = (label, at = '', cls = '') => `<button type="button" class="btn ${cls}" ${at}>${label}</button>`;
const SUBMIT = label => `<button type="submit" class="btn">${label}</button>`;
const H1 = (t, cls = 'h-xl') => `<h1 class="${cls}" tabindex="-1">${t}</h1>`;
const EMPTY = (ic, t, d, btn, to) =>
  `<div class="empty">${I(ic, 48)}<h2>${t}</h2><p class="muted">${d}</p>${btn ? BTN(btn, `data-go="${to}"`, 'btn-inline') : ''}</div>`;
const FALLBACK = '<span class="muted">Belum diisi</span>';
const val = v => (v ? esc(v) : FALLBACK);

/* kerangka layar: status bar, header (opsional), area isi yang bisa di-scroll, aksi bawah / navigasi bawah */
function page({ title = '', back = true, head = '', body = '', foot = '', nav = '', form = false, cls = '', sb = true }) {
  const tag = form ? 'form' : 'div';
  const header = head || (back || title
    ? `<header class="top">${back ? `<button type="button" class="icon-btn" data-back aria-label="Kembali">${I('back')}</button>` : ''}${title ? H1(title, 'top-title') : ''}</header>`
    : '');
  return `<${tag} class="scr ${cls}" id="scr"${form ? ' novalidate' : ''}>${sb ? SB() : ''}${header}` +
    `<div class="body">${body}</div>${foot ? `<div class="foot">${foot}</div>` : ''}${nav ? NAV(nav) : ''}</${tag}>`;
}
const NAV = cur => `<nav class="bnav" aria-label="Navigasi utama">` +
  [['dashboard', 'Beranda', 'home'], ['klaim', 'Klaim', 'shield'], ['notifikasi', 'Notifikasi', 'bell'], ['profil', 'Profil', 'user']]
    .map(([k, t, ic]) => `<button type="button" data-go="${k}"${k === cur ? ' aria-current="page"' : ''}>${I(ic, 26)}<span>${t}</span></button>`).join('') +
  `</nav>`;

/* form: label terlihat + pesan galat inline di bawah field */
const field = (id, label, control) => `<div class="field"><label for="${id}">${label}</label>${control}<p class="err" id="${id}-err" role="alert"></p></div>`;
const inp = (id, at, v = '') => `<input class="in" id="${id}" aria-describedby="${id}-err" value="${esc(v)}" ${at}>`;
const sel = (id, opts, v, ph) => `<select class="in" id="${id}" aria-describedby="${id}-err"><option value="">${ph}</option>` +
  opts.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('') + `</select>`;
const checkbox = (id, html) => `<div class="field"><label class="check-row"><input type="checkbox" class="check" id="${id}" aria-describedby="${id}-err"><span>${html}</span></label><p class="err" id="${id}-err" role="alert"></p></div>`;

/* validasi daftar [id, fn]; tampilkan galat dan fokus ke field pertama yang salah */
function cek(rules) {
  let first = null;
  for (const [id, fn] of rules) {
    const el = document.getElementById(id), msg = fn(el.type === 'checkbox' ? el.checked : el.value);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    document.getElementById(id + '-err').textContent = msg;
    if (msg && !first) first = el;
  }
  if (first) first.focus();
  return !first;
}

/* field akun & usaha dipakai ulang oleh Registrasi, Profil Usaha, dan Data Akun */
const AKUN_HTML = () =>
  field('nama', 'Nama Lengkap', inp('nama', 'type="text" autocomplete="name" maxlength="60"', S.akun.nama)) +
  field('hp', 'Nomor HP', inp('hp', 'type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="08xxxxxxxxxx"', S.akun.hp)) +
  field('email', 'Email', inp('email', 'type="email" autocomplete="email" maxlength="80" placeholder="nama@email.com"', S.akun.email));
const AKUN_RULES = [['nama', V.nama], ['hp', V.hp], ['email', V.email]];
const readAkun = () => ({ nama: $('#nama').value.trim(), hp: $('#hp').value.replace(/[\s-]/g, ''), email: $('#email').value.trim() });

const USAHA_HTML = () =>
  field('u-nama', 'Nama Usaha', inp('u-nama', 'type="text" maxlength="60" placeholder="Contoh: Toko Sukses Jaya"', S.usaha.nama)) +
  field('u-jenis', 'Jenis Usaha', sel('u-jenis', JENIS_USAHA, S.usaha.jenis, 'Pilih kategori')) +
  field('u-alamat', 'Alamat Usaha', `<textarea class="in" id="u-alamat" aria-describedby="u-alamat-err" rows="2" maxlength="160" placeholder="Masukkan alamat lengkap">${esc(S.usaha.alamat)}</textarea>`) +
  field('u-skala', 'Skala Usaha', sel('u-skala', SKALA, S.usaha.skala, 'Pilih skala'));
const USAHA_RULES = [['u-nama', V.wajib('Nama usaha')], ['u-jenis', V.wajib('Jenis usaha')], ['u-alamat', V.wajib('Alamat usaha')], ['u-skala', V.wajib('Skala usaha')]];
const readUsaha = () => ({ nama: $('#u-nama').value.trim(), jenis: $('#u-jenis').value, alamat: $('#u-alamat').value.trim(), skala: $('#u-skala').value });

const onSubmit = fn => { $('#scr').onsubmit = e => { e.preventDefault(); fn(); }; };

/* ---------- layar ---------- */
const screens = {

  splash: { t: '1. Splash Screen',
    html: () => page({ back: false, sb: false, cls: 'splash',
      body: `<div class="wave t" aria-hidden="true">${I('waveTop', 393)}</div><div class="wave b" aria-hidden="true">${I('waveBottom', 393)}</div>` +
        `<div class="splash-in">${I('logo', 112)}${H1('UMKM Protect', 'splash-title')}<p class="lead">Lindungi Usahamu,<br>Wujudkan Masa Depan Lebih Aman</p>` +
        `${I('shopColor', 120)}${BTN('Mulai', 'data-go="onboarding"')}</div>` }) },

  onboarding: { t: '2. Onboarding',
    html: () => page({ back: false,
      body: `<div class="hero">${I('shieldHero', 200)}</div>${H1('Perlindungan untuk UMKM')}` +
        `<p class="lead">Dapatkan asuransi usaha dengan mudah, cepat, dan terjangkau.</p>` +
        `<div class="dots" aria-hidden="true"><span class="on"></span><span></span><span></span></div>`,
      foot: BTN('Selanjutnya', 'data-go="registrasi"') + `<button type="button" class="link" data-go="registrasi">Lewati</button>` }) },

  registrasi: { t: '3. Registrasi',
    html: () => page({ form: true,
      body: H1('Daftar Akun') + `<p class="lead">Mulai perjalanan perlindungan untuk usaha Anda.</p>` + AKUN_HTML() +
        field('pass', 'Password', `<div class="pw"><input class="in" id="pass" type="password" autocomplete="new-password" aria-describedby="pass-err" minlength="6">` +
          `<button type="button" class="icon-btn" id="lihat" aria-label="Tampilkan password" aria-pressed="false">${I('eye', 22)}</button></div>`) +
        checkbox('setuju', 'Saya setuju dengan <span class="lk">syarat &amp; ketentuan serta kebijakan privasi</span>'),
      foot: SUBMIT('Daftar') }),
    init() {
      $('#lihat').onclick = e => {
        const b = e.currentTarget, buka = $('#pass').type === 'password';
        $('#pass').type = buka ? 'text' : 'password';
        b.setAttribute('aria-pressed', String(buka));   // label tetap, status dibaca dari aria-pressed
        b.innerHTML = I(buka ? 'eyeOff' : 'eye', 22);
      };
      onSubmit(() => {
        if (!cek([...AKUN_RULES, ['pass', V.pass], ['setuju', V.centang('Centang persetujuan syarat & ketentuan.')]])) return;
        S.akun = readAkun(); save();   // password sengaja tidak disimpan
        go('otp');
      });
    } },

  otp: { t: '4. Verifikasi OTP',
    html: () => page({ form: true,
      body: H1('Verifikasi Nomor HP') +
        `<p class="lead">Masukkan kode OTP yang kami kirim ke ${S.akun.hp ? `<strong>${esc(S.akun.hp)}</strong>` : 'nomor HP Anda'}.</p>` +
        `<fieldset class="otp"><legend>Kode OTP (6 digit)</legend><div class="otp-row">` +
        [0, 1, 2, 3, 4, 5].map(i => `<input class="in otp-in" id="o${i}" inputmode="numeric" maxlength="6" aria-label="Digit ${i + 1}" aria-describedby="otp-err"${i ? '' : ' autocomplete="one-time-code"'}>`).join('') +
        `</div><p class="err" id="otp-err" role="alert"></p></fieldset>` +
        `<p class="resend" id="resend"></p><div class="hero">${I('mail', 120)}</div>`,
      foot: SUBMIT('Verifikasi') }),
    init() {
      const ins = $$('.otp-in');
      const isi = (i, digits) => {   // sebar digit (ketik/tempel/autofill) ke kotak berikutnya
        [...digits].slice(0, 6 - i).forEach((c, j) => { ins[i + j].value = c; });
        ins[Math.min(i + digits.length, 5)].focus();
      };
      ins.forEach((el, i) => {
        el.addEventListener('input', () => { const d = el.value.replace(/\D/g, ''); el.value = ''; if (d) isi(i, d); });
        el.addEventListener('keydown', e => { if (e.key === 'Backspace' && !el.value && ins[i - 1]) ins[i - 1].focus(); });
        el.addEventListener('paste', e => { e.preventDefault(); const d = (e.clipboardData.getData('text') || '').replace(/\D/g, ''); if (d) isi(i, d); });
      });
      onSubmit(() => {
        const ok = /^\d{6}$/.test(ins.map(x => x.value).join(''));   // prototipe: semua 6 digit diterima
        $('#otp-err').textContent = ok ? '' : 'Masukkan 6 digit kode OTP.';
        ins.forEach(x => x.setAttribute('aria-invalid', String(!ok)));
        if (ok) go('identitas'); else (ins.find(x => !x.value) || ins[0]).focus();
      });
      hitungMundur();
    } },

  identitas: { t: '5. Verifikasi Identitas',
    html: () => {
      const pick = (id, t, d, ic) => `<div><label class="pick" for="${id}"><span class="pick-img" id="${id}-pv">${I(ic, 56)}</span>` +
        `<strong>${t}</strong><span class="muted">${d}</span>${I('upload', 18)}` +
        `<input type="file" id="${id}" accept="image/*" class="sr-only" aria-describedby="${id}-err"></label><p class="err" id="${id}-err" role="alert"></p></div>`;
      return page({ form: true,
        body: H1('Verifikasi Identitas') + `<p class="lead">Unggah KTP dan foto wajah untuk melindungi akun usaha Anda.</p>` +
          `<div class="id-grid">${pick('ktp', 'Foto KTP', 'Pastikan seluruh teks terbaca jelas', 'ktp')}${pick('selfie', 'Selfie Wajah', 'Hadap kamera di dalam frame', 'face')}</div>` +
          `<div class="note">${I('shield', 22)}<p>Cahaya cukup, tanpa masker atau kacamata, dan foto tidak buram.</p></div>` +
          checkbox('setuju', 'Saya setuju data KTP dan wajah diproses sesuai Kebijakan Privasi.'),
        foot: SUBMIT('Verifikasi') + `<button type="button" class="link" data-go="usaha">Lewati dulu</button>` });
    },
    init() {
      ['ktp', 'selfie'].forEach(id => $('#' + id).addEventListener('change', e => {
        const f = e.target.files[0]; if (!f) return;
        const img = new Image(); img.alt = 'Pratinjau foto'; img.src = URL.createObjectURL(f);   // hanya pratinjau, tidak disimpan
        $('#' + id + '-pv').replaceChildren(img);
      }));
      onSubmit(() => {
        if (!cek([['ktp', V.centang('Unggah foto KTP.')], ['selfie', V.centang('Unggah foto selfie.')], ['setuju', V.centang('Centang persetujuan pemrosesan data.')]])) return;
        toast('Identitas terverifikasi'); go('usaha');
      });
    } },

  usaha: { t: '6. Profil Usaha',
    html: () => page({ form: true,
      body: H1('Profil Usaha') + `<p class="lead">Lengkapi data usaha Anda untuk proses pendaftaran.</p>` + USAHA_HTML(),
      foot: SUBMIT('Lanjutkan') }),
    init() { onSubmit(() => { if (!cek(USAHA_RULES)) return; S.usaha = readUsaha(); save(); go('paket'); }); } },

  paket: { t: '7. Pilih Paket Asuransi',
    html: () => page({ form: true,
      body: H1('Pilih Paket Asuransi') + `<p class="lead">Sesuaikan perlindungan dengan kebutuhan usaha Anda.</p>` +
        `<fieldset class="opts"><legend class="sr-only">Paket asuransi</legend>` +
        Object.entries(P).map(([k, p]) =>
          `<label class="opt"><span class="opt-main"><span class="opt-title">${p.n}</span>` +
          `<span class="opt-price">${rp(p.harga)} <small>/ bulan</small></span>` +
          `<ul class="benefits">${[p.b1, p.b2].map(b => `<li>${I('check', 16)}<span>${b}</span></li>`).join('')}</ul><span class="muted">${teksAdmin(p)}</span></span>` +
          `<input type="radio" class="check" name="paket" value="${k}" aria-describedby="paket-err"${S.paket === k ? ' checked' : ''}></label>`).join('') +
        `</fieldset><p class="err" id="paket-err" role="alert"></p>`,
      foot: SUBMIT('Lanjutkan') }),
    init() {
      $$('[name=paket]').forEach(r => r.onchange = () => { S.paket = r.value; save(); $('#paket-err').textContent = ''; });
      onSubmit(() => {
        if (P[S.paket]) return go('detail');
        $('#paket-err').textContent = 'Pilih salah satu paket.'; $('[name=paket]').focus();
      });
    } },

  detail: { t: '8. Detail Paket',
    html: () => {
      const p = P[S.paket];
      if (!p) return page({ title: 'Detail Paket', body: EMPTY('shield', 'Belum ada paket dipilih', 'Pilih paket asuransi untuk melihat detail manfaatnya.', 'Pilih Paket', 'paket') });
      return page({ title: 'Detail Paket',
        body: `<div class="card sel center"><p class="opt-title big">${p.n}</p><p class="opt-price big">${rp(p.harga)} <small>/ bulan</small></p></div>` +
          `<h2>Manfaat</h2><ul class="benefits lg">${[p.b1, p.b2, 'Perlindungan 24/7', 'Notifikasi aman'].map(b => `<li>${I('check', 18)}<span>${b}</span></li>`).join('')}</ul><p class="note">${teksAdmin(p)}</p>` +
          `<p class="total-line">Total per bulan <strong>${rp(total())}</strong></p>`,
        foot: BTN('Lanjutkan', 'data-go="pembayaran"') });
    } },

  pembayaran: { t: '9. Pembayaran Premi',
    html: () => {
      const p = P[S.paket];
      if (!p) return page({ title: 'Pembayaran Premi', body: EMPTY('wallet', 'Belum ada paket dipilih', 'Pilih paket asuransi sebelum melakukan pembayaran.', 'Pilih Paket', 'paket') });
      const kurang = kurangData();
      return page({ title: 'Pembayaran Premi', form: true,
        body: (kurang ? `<div class="note warn">${I('info', 22)}<div><p>${kurang === 'akun' ? 'Data akun belum diisi.' : 'Profil usaha belum diisi.'} Lengkapi dulu agar polis dapat diterbitkan.</p>` +
            BTN(kurang === 'akun' ? 'Isi Data Akun' : 'Isi Profil Usaha', `data-go="${kurang === 'akun' ? 'registrasi' : 'usaha'}"`, 'btn-2 btn-sm') + `</div></div>` : '') +
          `<fieldset class="opts"><legend class="legend">Pilih metode pembayaran</legend>` +
          METODE.map(([n, ic]) => `<label class="opt pay"><span class="pay-ic">${I(ic, ['qris', 'gopay', 'dana'].includes(ic) ? 48 : 32)}</span><span class="opt-title sm">${n}</span>` +
            `<input type="radio" class="check" name="metode" value="${n}" aria-describedby="metode-err"${S.metode === n ? ' checked' : ''}></label>`).join('') +
          `</fieldset><p class="err" id="metode-err" role="alert"></p>` +
          `<div class="card summary"><dl class="dl"><dt>${p.n}</dt><dd>${rp(p.harga)}</dd></dl>` +
          `<p class="total-line">Total Pembayaran <strong>${rp(total())}</strong></p></div>`,
        foot: SUBMIT('Bayar Sekarang') });
    },
    init() {
      $$('[name=metode]').forEach(r => r.onchange = () => { S.metode = r.value; save(); $('#metode-err').textContent = ''; });
      if ($('#scr').tagName === 'FORM') onSubmit(() => {
        const err = bayar();
        if (!err) return go('sukses');
        $('#metode-err').textContent = err; $('[name=metode]').focus();
      });
    } },

  sukses: { t: '10. Pembayaran Berhasil',
    html: () => {
      const b = lastBayar();
      if (!b) return page({ title: 'Pembayaran', body: EMPTY('wallet', 'Belum ada pembayaran', 'Pembayaran premi yang berhasil akan tampil di sini.', 'Pilih Paket', 'paket') });
      return page({ back: false,
        body: `<div class="hero celebrate">${I('celebrate', 64)}<span class="big-ok">${I('check', 64)}</span>${I('celebrate', 64, 'flip')}</div>` +
          H1('Pembayaran Berhasil!') + `<p class="lead">Premi Anda telah berhasil dibayar pada ${fmtWaktu(new Date(b.tgl))}.</p>` +
          `<div class="card"><dl class="dl"><dt>Jumlah</dt><dd>${rp(b.jumlah)}</dd><dt>Metode</dt><dd>${esc(b.metode)}</dd>` +
          `<dt>Paket</dt><dd>${P[b.paket].n}</dd>${polisAktif() ? `<dt>No. Polis</dt><dd>${esc(S.polis.no)}</dd>` : ''}</dl></div>`,
        foot: BTN('Lihat Polis', 'data-go="polis"') + BTN('Ke Beranda', 'data-go="dashboard"', 'btn-2') });
    } },

  dashboard: { t: '11. Dashboard',
    html: () => {
      const p = polisAktif(), n = namaDepan();
      return page({ nav: 'dashboard',
        head: `<header class="dash-head"><span class="brand">${I('logo', 36)}${H1('UMKM Protect', 'brand-name')}</span>` +
          `<button type="button" class="icon-btn" data-go="notifikasi" aria-label="Notifikasi">${I('bell', 26)}</button></header>`,
        body: `<section class="card soft greet"><div><h2 class="greet-t">Halo${n ? ', ' + esc(n) : ''}! ${I('hand', 28)}</h2>` +
            `<p>${p ? 'Usaha Anda terlindungi dengan baik.' : 'Lindungi usaha Anda mulai hari ini.'}</p></div>${I('shop', 72)}</section>` +
          (p
            ? `<section class="policy" aria-label="Polis aktif"><p class="pc-l">Polis Aktif</p><p class="pc-v">${P[p.paket].n}</p>` +
              `<div class="pc-row"><div><p class="pc-l">Berlaku Hingga</p><p class="pc-v">${fmtTgl(berlakuSampai(p))}</p></div>` +
              `<button type="button" class="btn-light" data-go="polis">Lihat Detail</button></div></section>`
            : `<section class="policy" aria-label="Polis"><p class="pc-v">Belum ada polis aktif</p><p class="pc-l">Pilih paket perlindungan yang sesuai untuk usaha Anda.</p>` +
              `<div class="pc-row"><span></span><button type="button" class="btn-light" data-go="paket">Pilih Paket</button></div></section>`) +
          `<h2>Menu Utama</h2><div class="menu">` +
          [['klaim', 'Ajukan Klaim', 'list'], ['riwayat', 'Riwayat Premi', 'history'], ['bantuan', 'Bantuan', 'help'], ['profil', 'Profil', 'userSearch']]
            .map(([k, t, ic]) => `<button type="button" class="tile" data-go="${k}"><span class="tile-ic">${I(ic, 36)}</span>${t}</button>`).join('') + `</div>` });
    } },

  polis: { t: '12. Kartu Polis Digital',
    html: () => {
      const p = polisAktif();
      if (!p) return page({ title: 'Kartu Polis Digital', body: EMPTY('shield', 'Belum ada polis aktif', 'Pilih paket dan selesaikan pembayaran untuk mendapatkan kartu polis digital.', 'Pilih Paket', 'paket') });
      const mulai = new Date(p.mulai);
      return page({ title: 'Kartu Polis Digital',
        body: `<section class="policy"><div class="pc-brand">${I('shield', 40)}<span>UMKM PROTECT</span></div><dl class="dl">` +
          `<dt>No. Polis</dt><dd>${esc(p.no)}</dd><dt>Nama Usaha</dt><dd>${val(S.usaha.nama)}</dd><dt>Paket</dt><dd>${P[p.paket].n}</dd>` +
          `<dt>Masa Berlaku</dt><dd>${fmtTgl(mulai)} – ${fmtTgl(berlakuSampai(p))}</dd></dl></section>` +
          `<div class="card row">${I('qrCode', 88)}<div><p class="strong">Pindai</p><p class="muted">untuk verifikasi keaslian polis</p></div></div>`,
        foot: BTN('Simpan ke Galeri', 'data-act="info" data-msg="Kartu polis disimpan ke galeri (simulasi)"') });
    } },

  klaim: { t: '13. Pengajuan Klaim',
    html: () => {
      if (!polisAktif()) return page({ title: 'Pengajuan Klaim', nav: 'klaim',
        body: EMPTY('claimDoc', 'Belum ada polis aktif', 'Klaim dapat diajukan setelah Anda memiliki polis aktif.', 'Pilih Paket', 'paket') });
      const k = S.klaim;
      return page({ title: 'Pengajuan Klaim', form: true, nav: 'klaim',
        body: `<p class="lead">Laporkan klaim dengan mudah melalui aplikasi.</p><div class="hero">${I('claimDoc', 140)}</div>` +
          `<ol class="steps plain">${['Isi Formulir Klaim', 'Unggah Dokumen', 'Kirim Pengajuan'].map((t, i) => `<li><span class="dot num">${i + 1}</span><span class="strong">${t}</span></li>`).join('')}</ol>` +
          (k ? `<div class="note">${I('info', 22)}<div><p>Anda sudah mengajukan klaim pada ${fmtTgl(new Date(k.dikirim))}. Pengajuan baru akan menggantikannya.</p>${BTN('Lihat Status', 'data-go="status"', 'btn-2 btn-sm')}</div></div>` : '') +
          `<h2>Formulir Klaim</h2>` +
          field('k-jenis', 'Jenis kejadian', sel('k-jenis', JENIS_KLAIM, '', 'Pilih jenis kejadian')) +
          field('k-tgl', 'Tanggal kejadian', inp('k-tgl', `type="date" max="${isoTgl(new Date())}"`)) +
          field('k-desk', 'Kronologi kejadian', `<textarea class="in" id="k-desk" aria-describedby="k-desk-err" rows="3" maxlength="500" placeholder="Ceritakan singkat apa yang terjadi"></textarea>`) +
          field('k-dok', 'Dokumen pendukung', `<input class="in file" id="k-dok" type="file" accept="image/*,.pdf" aria-describedby="k-dok-err">`),
        foot: SUBMIT('Kirim Pengajuan') });
    },
    init() {
      if ($('#scr').tagName !== 'FORM') return;
      onSubmit(() => {
        if (!cek([['k-jenis', V.wajib('Jenis kejadian')], ['k-tgl', V.tglLalu], ['k-desk', V.desk], ['k-dok', V.wajib('Dokumen pendukung')]])) return;
        const f = $('#k-dok').files[0];
        S.klaim = { jenis: $('#k-jenis').value, tgl: $('#k-tgl').value, desk: $('#k-desk').value.trim(), dok: f ? f.name : '', dikirim: new Date().toISOString() };
        save(); go('status');
      });
    } },

  status: { t: '14. Status Klaim',
    html: () => {
      const k = S.klaim;
      if (!k) return page({ title: 'Status Klaim', body: EMPTY('claim', 'Belum ada pengajuan klaim', 'Ajukan klaim bila usaha Anda mengalami kerugian.', 'Ajukan Klaim', 'klaim') });
      const step = (done, t, d) => `<li><span class="dot${done ? '' : ' wait'}">${I(done ? 'check' : 'clock', 20)}</span><div><p class="strong">${t}</p><p class="muted">${d}</p></div></li>`;
      const lolos = lolosPada(k), r = k.penerima;
      const batas = new Date(new Date(k.dikirim).getTime() + BATAS_SELEKSI);
      const pesan = r ? 'Data penerima sudah dikirim. Verifikasi dan pencairan dana asuransi sedang diproses.'
        : lolos ? 'Dokumen Anda lolos seleksi. Lengkapi data penerima dana untuk proses pencairan.'
        : 'Dokumen sedang diseleksi, maksimal 3×24 jam. Kami akan mengirim notifikasi setelah hasilnya keluar.';
      return page({ title: 'Status Klaim',
        body: `<ol class="steps">` +
          step(true, 'Isi Formulir Klaim', esc(k.jenis)) +
          step(true, 'Unggah Dokumen', k.dok ? esc(k.dok) : 'Tanpa dokumen pendukung') +
          step(true, 'Kirim Pengajuan', fmtWaktu(new Date(k.dikirim))) +
          step(!!lolos, 'Seleksi Dokumen', lolos ? `Lolos seleksi pada ${fmtWaktu(lolos)}` : `Paling lambat ${fmtWaktu(batas)}`) +
          step(!!r, 'Data Penerima Dana', r ? `Dikirim ${fmtWaktu(new Date(r.dikirim))}` : lolos ? 'Menunggu diisi' : 'Setelah lolos seleksi') +
          step(false, 'Verifikasi & Pencairan', r ? 'Sedang diproses' : 'Belum dimulai') + `</ol>` +
          `<div class="note">${I('info', 22)}<p>${pesan}</p></div>` +
          `<div class="card"><dl class="dl"><dt>Tanggal kejadian</dt><dd>${fmtTgl(dariIsoTgl(k.tgl))}</dd></dl><p class="desk">${esc(k.desk)}</p></div>`,
        foot: r ? BTN('Lihat Data Penerima', 'data-go="penerima"', 'btn-2')
          : lolos ? BTN('Isi Data Penerima Dana', 'data-go="penerima"')
          : BTN('Simulasi: loloskan sekarang', 'data-act="loloskan"', 'btn-2') });
    } },

  riwayat: { t: '15. Riwayat Pembayaran',
    html: () => page({ title: 'Riwayat Pembayaran',
      body: S.bayar.length
        ? `<ul class="list">${S.bayar.slice().reverse().map(b => `<li class="card row"><span class="row-ic ok">${I('check', 22)}</span><div>` +
            `<p class="strong">${fmtWaktu(new Date(b.tgl))}</p><p class="strong">${rp(b.jumlah)}</p>` +
            `<p class="muted">${P[b.paket].n} · ${esc(b.metode)}</p><p class="ok">Pembayaran Berhasil</p></div></li>`).join('')}</ul>`
        : EMPTY('history', 'Belum ada pembayaran', 'Riwayat premi akan muncul setelah pembayaran pertama.', 'Pilih Paket', 'paket') }) },

  notifikasi: { t: '16. Notifikasi',
    html: () => {
      const now = new Date(), lalu = d => { const n = selisihHari(d, now); return n <= 0 ? 'Hari ini' : n === 1 ? 'Kemarin' : `${n} hari lalu`; };
      const items = [];   // [ikon, teks, waktu, nada, layarTujuan]
      const k = S.klaim, lolos = k && lolosPada(k, now), r = k && k.penerima;
      if (r) items.push(['wallet', 'Data penerima diterima. Verifikasi dan pencairan dana sedang diproses', lalu(new Date(r.dikirim)), 'ok', 'status']);
      else if (lolos) items.push(['check', 'Dokumen klaim Anda dinyatakan lolos seleksi. Tekan untuk mengisi data penerima dana', lalu(lolos), 'ok', 'penerima']);
      else if (k) items.push(['claim', `Pengajuan klaim (${esc(k.jenis)}) sedang diseleksi, maksimal 3×24 jam`, lalu(new Date(k.dikirim)), 'ok', 'status']);
      const due = polisAktif() && jatuhTempo();
      if (due) {
        const n = selisihHari(now, due);
        items.push(['bell', `Premi berikutnya jatuh tempo pada ${fmtTgl(due)}`, n > 0 ? `${n} hari lagi` : n === 0 ? 'Hari ini' : `Terlambat ${-n} hari`, n <= 3 ? 'danger' : 'muted']);
      }
      S.bayar.slice(-5).reverse().forEach(b => items.push(['check', `Pembayaran premi ${rp(b.jumlah)} berhasil`, lalu(new Date(b.tgl)), 'ok']));
      return page({ title: 'Notifikasi', nav: 'notifikasi',
        body: items.length
          ? `<ul class="list">${items.map(([ic, t, w, tone, to]) => {
              const isi = `<span class="row-ic">${I(ic, 22)}</span><span class="notif-t"><span class="strong">${t}</span><span class="${tone}">${w}</span></span>`;
              return to ? `<li><button type="button" class="card row notif" data-go="${to}">${isi}${I('chevron', 16)}</button></li>` : `<li class="card row">${isi}</li>`;
            }).join('')}</ul>`
          : EMPTY('bell', 'Belum ada notifikasi', 'Pengingat premi, status klaim, dan info pembayaran akan muncul di sini.') });
    } },

  bantuan: { t: '17. Pusat Bantuan',
    html: () => page({ title: 'Pusat Bantuan',
      body: field('cari', 'Cari pertanyaan', `<div class="search">${I('search', 20)}${inp('cari', 'type="search" autocomplete="off" placeholder="Ketik kata kunci"')}</div>`) +
        `<h2>FAQ Populer</h2><div class="faqs">` +
        [['Bagaimana cara melakukan klaim?', 'Buka menu Klaim, isi formulir klaim beserta dokumen pendukung, lalu kirim pengajuan. Statusnya bisa dipantau di Status Klaim.'],
         ['Metode pembayaran apa saja?', 'QRIS, GoPay, DANA, Transfer Bank, serta Kartu Debit/Kredit.'],
         ['Cara mengubah data usaha?', 'Buka Profil, pilih Data Akun, lalu perbarui data akun dan usaha Anda.']]
          .map(([q, a]) => `<details class="faq" data-q="${esc(q.toLowerCase())}"><summary>${I('help', 22)}<span>${q}</span>${I('chevron', 16, 'chev')}</summary><p>${a}</p></details>`).join('') +
        `</div><p class="muted" id="faq-none" hidden>Tidak ada pertanyaan yang cocok.</p>`,
      foot: BTN(`${I('headset', 24)} Hubungi Kami`, 'data-act="info" data-msg="Menghubungkan ke layanan pelanggan..."') }),
    init() {
      $('#cari').oninput = e => {
        const q = e.target.value.trim().toLowerCase();
        const shown = $$('.faq').filter(f => { const ok = f.dataset.q.includes(q); f.hidden = !ok; return ok; });
        $('#faq-none').hidden = shown.length > 0;
      };
    } },

  profil: { t: '18. Profil Saya',
    html: () => {
      const ini = inisial(), u = S.usaha;
      return page({ title: 'Profil Saya', nav: 'profil',
        body: `<section class="card row"><span class="avatar" aria-hidden="true">${ini ? esc(ini) : I('user', 32)}</span><div class="min0">` +
            `<p class="strong lg">${val(S.akun.nama)}</p><p>${val(S.akun.email)}</p><p class="muted">${val(S.akun.hp)}</p></div></section>` +
          `<section class="card"><h2>Data Usaha</h2><dl class="dl"><dt>Nama</dt><dd>${val(u.nama)}</dd><dt>Jenis</dt><dd>${val(u.jenis)}</dd>` +
            `<dt>Skala</dt><dd>${val(u.skala)}</dd><dt>Alamat</dt><dd>${val(u.alamat)}</dd></dl></section>` +
          `<ul class="mlist">` +
          [['user', 'Data Akun', 'data-go="akun"'], ['bell', 'Pengaturan Notifikasi', 'data-act="info" data-msg="Pengaturan notifikasi belum tersedia pada prototipe"'],
           ['lock', 'Keamanan Akun', 'data-act="info" data-msg="Keamanan akun belum tersedia pada prototipe"'], ['help', 'Pusat Bantuan', 'data-go="bantuan"'],
           ['info', 'Tentang Aplikasi', 'data-act="info" data-msg="UMKM Protect — prototipe aplikasi asuransi UMKM"']]
            .map(([ic, t, at]) => `<li><button type="button" ${at}>${I(ic, 24)}<span>${t}</span>${I('chevron', 16, 'chev')}</button></li>`).join('') + `</ul>` +
          BTN(`${I('logout', 22)} Keluar`, 'data-act="keluar"', 'btn-2') +
          BTN('Hapus data', 'data-act="hapus"', 'btn-danger') });
    } },

  /* layar tambahan (tidak ada di daftar kiri): form edit Data Akun dari Profil */
  akun: { t: 'Data Akun', hidden: true,
    html: () => page({ title: 'Data Akun', form: true,
      body: `<h2>Akun</h2>${AKUN_HTML()}<h2>Usaha</h2>${USAHA_HTML()}`,
      foot: SUBMIT('Simpan') }),
    init() {
      onSubmit(() => {
        if (!cek([...AKUN_RULES, ...USAHA_RULES])) return;
        S.akun = readAkun(); S.usaha = readUsaha(); save();
        toast('Data tersimpan'); back();
      });
    } },

  promo: { t: '19. Informasi & Promo',
    html: () => page({ back: false, cls: 'promo',
      head: `<header class="promo-hero"><div class="brand light"><span class="logo-badge">${I('logo', 32)}</span><span class="brand-name">UMKM Protect</span></div>` +
        H1('Bersama UMKM, Melangkah Lebih Kuat', 'promo-title') + `</header>`,
      body: `<div class="promo-art">${I('tree', 120)}${I('shopColor', 170)}</div>` +
        `<p class="lead">Lindungi aset usaha Anda dengan premi mulai ${rp(P.basic.harga)} per bulan, dengan klaim yang mudah dari aplikasi.</p>`,
      foot: BTN('Lindungi Usahamu Sekarang', 'data-go="paket"') }) },

  penerima: { t: '20. Data Penerima Dana',
    html: () => {
      const k = S.klaim, title = 'Data Penerima Dana';
      if (!k) return page({ title, body: EMPTY('claim', 'Belum ada pengajuan klaim', 'Ajukan klaim terlebih dahulu.', 'Ajukan Klaim', 'klaim') });
      if (!lolosPada(k)) return page({ title, body: EMPTY('clock', 'Dokumen masih diseleksi', 'Formulir ini terbuka setelah dokumen dinyatakan lolos seleksi.', 'Lihat Status', 'status') });
      const r = k.penerima;
      if (r) return page({ title,
        body: `<div class="note">${I('info', 22)}<p>Data sudah dikirim. Verifikasi dan pencairan dana asuransi sedang diproses.</p></div>` +
          `<div class="card"><dl class="dl"><dt>Nama</dt><dd>${esc(r.nama)}</dd><dt>NIK</dt><dd>${esc(r.nik)}</dd><dt>Identitas</dt><dd>${esc(r.ident)}</dd>` +
          `<dt>Bank</dt><dd>${esc(r.bank)}</dd><dt>No. Rekening</dt><dd>${esc(r.rek)}</dd></dl></div>`,
        foot: BTN('Lihat Status', 'data-go="status"') });
      return page({ title, form: true,
        body: `<p class="lead">Lengkapi data penerima untuk pencairan dana asuransi.</p>` +
          field('r-nama', 'Nama Lengkap', inp('r-nama', 'type="text" autocomplete="name" maxlength="60"', S.akun.nama)) +
          field('r-nik', 'NIK', inp('r-nik', 'type="text" inputmode="numeric" autocomplete="off" maxlength="16" placeholder="16 angka"')) +
          field('r-ident', 'Identitas diri (foto KTP, SIM, atau paspor)', `<input class="in file" id="r-ident" type="file" accept="image/*,.pdf" aria-describedby="r-ident-err">`) +
          field('r-bank', 'Nama Bank', inp('r-bank', 'type="text" autocomplete="off" maxlength="40" placeholder="Contoh: BRI"')) +
          field('r-rek', 'Nomor Rekening Tujuan', inp('r-rek', 'type="text" inputmode="numeric" autocomplete="off" maxlength="22"')),
        foot: SUBMIT('Kirim Data') });
    },
    init() {
      if ($('#scr').tagName !== 'FORM') return;
      onSubmit(() => {
        if (!cek([['r-nama', V.nama], ['r-nik', V.nik], ['r-ident', V.wajib('Identitas diri')], ['r-bank', V.wajib('Nama bank')], ['r-rek', V.rek]])) return;
        S.klaim.penerima = { nama: $('#r-nama').value.trim(), nik: samarkan($('#r-nik').value), ident: $('#r-ident').files[0].name,
          bank: $('#r-bank').value.trim(), rek: samarkan($('#r-rek').value), dikirim: new Date().toISOString() };
        save(); toast('Data penerima terkirim'); go('status', { replace: 1 });
      });
    } }
};

/* ---------- mesin navigasi ---------- */
let cur = null, stack = [], timers = [];
const setI = (f, ms) => timers.push(setInterval(f, ms));
const clearAll = () => { timers.forEach(clearInterval); timers = []; };

function hitungMundur() {
  let n = 30;
  const tick = () => {
    const el = $('#resend'); if (!el) return;
    if (n > 0) { el.textContent = `Kirim ulang kode dalam 00.${pad(n--)}`; return; }
    clearAll();
    el.innerHTML = '<button type="button" class="link" id="rk">Kirim Ulang</button>';
    $('#rk').onclick = () => { toast('Kode OTP dikirim ulang'); hitungMundur(); };
  };
  tick(); setI(tick, 1000);
}

function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2400); }

function go(name, o = {}) {
  clearAll();
  if (cur && !o.replace && !o.back && cur !== name) stack.push(cur);
  cur = name;
  const sc = screens[name];
  $('#phone').innerHTML = sc.html();
  $$('#index button').forEach(b => b.toggleAttribute('aria-current', b.dataset.go === name));
  if (sc.init) sc.init();
  if (o.focus !== false) $('#phone h1')?.focus({ preventScroll: true });   // pembaca layar mulai dari judul layar baru
}
const back = () => go(stack.length ? stack.pop() : 'dashboard', { back: 1 });

const ACT = {
  info: el => toast(el.dataset.msg),
  keluar: () => { stack = []; go('splash'); },
  /* khusus prototipe: lewati masa tunggu 3x24 jam agar alurnya bisa dicoba */
  loloskan: () => { S.klaim.lolos = new Date().toISOString(); save(); go('notifikasi'); },
  hapus: () => {
    if (!confirm('Hapus semua data prototipe (akun, usaha, polis, pembayaran, klaim)? Tindakan ini tidak dapat dibatalkan.')) return;
    S = blank();
    try { localStorage.removeItem(KEY); } catch (e) { /* abaikan */ }
    stack = []; go('splash'); toast('Data dihapus');
  }
};

function boot() {
  try { S = load(localStorage.getItem(KEY)); } catch (e) { S = blank(); }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-back],[data-go],[data-act]'); if (!t) return;
    if (t.hasAttribute('data-back')) return back();
    if (t.dataset.go) { if (t.closest('#index')) stack = []; return go(t.dataset.go); }
    ACT[t.dataset.act]?.(t);
  });
  /* hapus pesan galat begitu field diperbaiki */
  const bersih = e => {
    const el = e.target; if (el.getAttribute?.('aria-invalid') !== 'true') return;
    el.setAttribute('aria-invalid', 'false');
    const er = document.getElementById(el.id + '-err'); if (er) er.textContent = '';
  };
  document.addEventListener('input', bersih);
  document.addEventListener('change', bersih);

  $('#index').innerHTML = '<h2>UMKM Protect – Layar</h2>' +
    Object.entries(screens).filter(([, s]) => !s.hidden).map(([k, s]) => `<button type="button" data-go="${k}">${s.t}</button>`).join('');

  /* skala bingkai 393 x 852 agar muat; lebar panel kiri dibaca langsung dari DOM (0 bila disembunyikan) */
  const fit = () => {
    const side = $('#index').offsetWidth, gap = side ? 24 : 0;
    let k = Math.min((innerHeight - gap) / 852, (innerWidth - side - gap) / 393);
    if (side) k = Math.min(1, k);
    $('#phone').style.zoom = k;
  };
  addEventListener('resize', fit); fit();

  go('splash', { focus: false });
}

/* di browser: jalankan aplikasi; di Node (selfcheck): ekspor helper murni */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { esc, rp, addMonths, fmtTgl, fmtWaktu, selisihHari, V, load, blank, bayar, total, polisAktif, berlakuSampai, jatuhTempo,
    screens, lolosPada, samarkan, getS: () => S, setS: s => { S = s; } };
} else boot();
