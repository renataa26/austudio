<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ config('license.product.name') }} — Beli & Aktivasi</title>
    <style>
        :root { --bg:#0f1117; --panel:#171a23; --panel2:#1e2230; --line:#2a2f40; --text:#eef0f6; --text2:#aab1c4; --accent:#7c5cff; --accent2:#a78bfa; --ok:#34d399; --warn:#fbbf24; --err:#f87171; }
        * { box-sizing:border-box; } body { margin:0; font-family:'Segoe UI',system-ui,sans-serif; background:var(--bg); color:var(--text); line-height:1.55; }
        a { color:var(--accent2); } .wrap { max-width:960px; margin:0 auto; padding:0 20px 80px; }
        header.top { display:flex; align-items:center; justify-content:space-between; padding:18px 0; border-bottom:1px solid var(--line); }
        .brand { font-weight:800; font-size:18px; letter-spacing:.3px; } .brand span { color:var(--accent2); }
        nav a { color:var(--text2); text-decoration:none; margin-left:18px; font-size:14px; } nav a:hover { color:var(--text); }
        h1 { font-size:34px; margin:38px 0 10px; line-height:1.2; } h2 { font-size:22px; margin:36px 0 12px; } h3 { font-size:16px; margin:0 0 8px; }
        p.lead { color:var(--text2); font-size:17px; max-width:640px; }
        .card { background:var(--panel); border:1px solid var(--line); border-radius:14px; padding:20px; margin-top:14px; }
        .grid { display:grid; gap:14px; } @media(min-width:760px){ .g2 { grid-template-columns:1fr 1fr; } .g3 { grid-template-columns:repeat(3,1fr); } }
        .price { font-size:40px; font-weight:800; } .muted { color:var(--text2); font-size:14px; }
        button, .btn { display:inline-flex; align-items:center; gap:8px; border:0; border-radius:10px; padding:11px 18px; font-size:14.5px; font-weight:600; cursor:pointer; text-decoration:none; }
        .btn.primary, button.primary { background:var(--accent); color:#fff; } button.primary:hover { background:#6a4bf0; }
        .btn.ghost, button.ghost { background:transparent; color:var(--text); border:1px solid var(--line); } button.sm { padding:7px 12px; font-size:13px; }
        button.danger { background:transparent; color:var(--err); border:1px solid #5b2b2b; }
        input { width:100%; padding:11px 13px; border-radius:10px; border:1px solid var(--line); background:var(--panel2); color:var(--text); font-size:14.5px; }
        label { display:block; font-size:13px; color:var(--text2); margin:10px 0 5px; }
        .row { display:flex; gap:10px; align-items:center; flex-wrap:wrap; } .sp { justify-content:space-between; }
        .pill { display:inline-block; padding:3px 10px; border-radius:999px; font-size:12px; font-weight:700; }
        .pill.ok { background:#12362b; color:var(--ok); } .pill.warn { background:#3a2f10; color:var(--warn); } .pill.err { background:#3d1a1a; color:var(--err); } .pill.neu { background:#262b3d; color:var(--text2); }
        code.key { font-family:Consolas,monospace; font-size:18px; letter-spacing:1.5px; background:#0b0d13; padding:8px 12px; border-radius:8px; border:1px solid var(--line); }
        .steps li { margin-bottom:8px; color:var(--text2); } .steps b { color:var(--text); }
        .notice { padding:12px 14px; border-radius:10px; font-size:14px; margin-top:12px; } .notice.warn { background:#3a2f10; color:var(--warn); } .notice.err { background:#3d1a1a; color:var(--err); } .notice.ok { background:#12362b; color:var(--ok); }
        .hidden { display:none !important; } table { width:100%; border-collapse:collapse; font-size:14px; } th,td { text-align:left; padding:9px 8px; border-bottom:1px solid var(--line); } th { color:var(--text2); font-weight:600; font-size:12.5px; text-transform:uppercase; letter-spacing:.4px; }
        .modal-bg { position:fixed; inset:0; background:rgba(0,0,0,.6); display:grid; place-items:center; z-index:20; } .modal { width:min(400px,92vw); }
        footer { color:var(--text2); font-size:13px; border-top:1px solid var(--line); margin-top:50px; padding-top:20px; }
    </style>
</head>
<body>
<div class="wrap">
    <header class="top">
        <div class="brand">AU <span>Studio</span></div>
        <nav><a href="/toko">Produk</a><a href="/install">Instalasi</a><a href="/akun">Akun &amp; Lisensi</a><a href="/">Buka web app</a></nav>
    </header>

    <h1>Screenshot palsu yang terlihat nyata — dalam satu aplikasi Android.</h1>
    <p class="lead">AU Studio membuat chat, story, postingan, profil, berita, dan saldo palsu untuk puluhan tools. Beli sekali, dapatkan kunci aktivasi, unduh APK resmi, dan pakai tanpa Google Play Store.</p>

    <div class="grid g2">
        <div class="card">
            <h3>Harga</h3>
            <div class="price">Rp {{ number_format(config('license.product.price'), 0, ',', '.') }}</div>
            <p class="muted">Pembayaran sekali · {{ config('license.product.max_devices') }} perangkat aktif ·
                {{ config('license.product.duration_days') ? 'berlaku ' . config('license.product.duration_days') . ' hari' : 'seumur hidup' }}</p>
            <div class="row" style="margin-top:12px">
                <button class="primary" id="buyBtn">Beli lisensi</button>
                <a class="btn ghost" href="/download/apk">Unduh APK</a>
            </div>
            <div id="buyMsg" class="notice warn hidden"></div>
        </div>
        <div class="card">
            <h3>Cara kerjanya</h3>
            <ol class="steps" style="margin:0;padding-left:18px">
                <li><b>Beli</b> — buat akun, bayar lewat Midtrans (QRIS / e-wallet / kartu / VA).</li>
                <li><b>Kunci terbit</b> setelah server Midtrans mengonfirmasi pembayaran lunas.</li>
                <li><b>Unduh APK</b> resmi dari halaman akun, izinkan instalasi dari sumber ini.</li>
                <li><b>Aktifkan</b> — masukkan kunci di aplikasi; aplikasi memeriksa ke server lisensi.</li>
            </ol>
        </div>
    </div>

    <h2>Fitur yang tetap sama</h2>
    <div class="grid g3">
        <div class="card"><h3>33 generator</h3><p class="muted">WhatsApp, Instagram, TikTok, X, Snapchat, Telegram, berita, saldo bank, dan lainnya.</p></div>
        <div class="card"><h3>Editor langsung di layar</h3><p class="muted">Sentuh teks atau foto di layar HP untuk mengubahnya, tanpa panel ribet.</p></div>
        <div class="card"><h3>Karakter &amp; proyek</h3><p class="muted">Simpan karakter, proyek, dan riwayat export — tersimpan di perangkat.</p></div>
    </div>

    <h2>Halaman akun &amp; lisensi</h2>
    <div id="accountRoot"></div>

    <h2 id="install">Instalasi APK</h2>
    <div class="card">
        <ol class="steps" style="margin:0;padding-left:18px">
            <li>Di HP Android, buka <b>{{ rtrim(config('license.apk.site_url'), '/') }}/akun</b> lalu unduh APK (versi {{ config('license.apk.version') }}).</li>
            <li>Saat instalasi, izinkan <b>“Instal aplikasi tidak dikenal”</b> untuk browser/file manager yang kamu pakai (setelan keamanan Android untuk distribusi mandiri).</li>
            <li>Buka aplikasi, tempel <b>kunci aktivasi</b> dari halaman akun, lalu tekan <b>Aktifkan</b>.</li>
            <li>Status lisensi ditampilkan dan dipulihkan setiap aplikasi dibuka. Jika internet mati, aplikasi tetap jalan sampai masa luring berakhir ({{ (int) config('license.lease.ttl_hours') }} jam), lalu minta koneksi untuk memeriksa ulang.</li>
        </ol>
    </div>

    <footer>Tidak berafiliasi dengan aplikasi mana pun yang ditampilkan. Kunci lisensi disimpan di server dalam bentuk hash; pembayaran diverifikasi server-ke-server.</footer>
</div>

<div id="modalRoot"></div>

<script>
const CSRF = document.querySelector('meta[name="csrf-token"]').content;
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const rp = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');
const state = { data: null, authMode: null, authErr: '', msg: '' };
const statusLabel = { active:'Aktif', revoked:'Dicabut', expired:'Kedaluwarsa' };
const orderLabel = { pending:'Menunggu pembayaran', paid:'Lunas', expired:'Kedaluwarsa', failed:'Gagal', refunded:'Dikembalikan' };

async function api(url, opts = {}) {
    const res = await fetch(url, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': CSRF, ...(opts.headers || {}) }, ...opts });
    let body = null; try { body = await res.json(); } catch {}
    return { ok: res.ok, status: res.status, body };
}

async function loadState() { const r = await api('/account/state'); state.data = r.body || {}; render(); }

function render() {
    const d = state.data;
    if (!d) { $('#accountRoot').innerHTML = '<div class="card muted">Memuat…</div>'; return; }
    if (!d.user) {
        $('#accountRoot').innerHTML = `
          <div class="card">
            <p class="muted" style="margin-top:0">Masuk atau buat akun untuk membeli lisensi, melihat kunci aktivasi, dan mengelola perangkat.</p>
            <div class="row">
              <button class="primary" data-auth="login">Masuk</button>
              <button class="ghost" data-auth="register">Daftar akun baru</button>
            </div>
            ${d.configured ? '' : '<div class="notice warn">Pembayaran belum dikonfigurasi di server (MIDTRANS_SERVER_KEY kosong). Admin perlu mengisi kredensial Midtrans sandbox di .env — lihat docs/PAYMENT.md.</div>'}
          </div>`;
        return;
    }
    const lic = d.licenses || [], orders = d.orders || [];
    $('#accountRoot').innerHTML = `
      <div class="card">
        <div class="row sp"><div><h3 style="margin:0">${esc(d.user.name)}</h3><div class="muted">${esc(d.user.email)}</div></div>
          <div class="row"><a class="btn ghost sm" href="/download/apk">Unduh APK ${d.apk?.available ? '(v' + esc(d.apk.version) + ', ' + (d.apk.size/1048576).toFixed(1) + ' MB)' : '(belum diunggah)'}</a>
          <button class="ghost sm" id="logoutBtn">Keluar</button></div></div>
        ${d.configured ? '' : '<div class="notice warn">Pembayaran belum dikonfigurasi (MIDTRANS_SERVER_KEY kosong di .env). Tombol Beli akan gagal sampai kredensial sandbox diisi.</div>'}
      </div>
      ${lic.length === 0 ? '<div class="card muted">Belum ada lisensi. Beli lisensi untuk mendapatkan kunci aktivasi.</div>' : lic.map((l) => `
        <div class="card" data-lic="${l.id}">
          <div class="row sp"><div class="row"><h3 style="margin:0">Lisensi #${l.id}</h3><span class="pill ${l.status === 'active' ? 'ok' : 'err'}">${statusLabel[l.status] || l.status}</span></div>
            <span class="muted">${l.expires_at ? 'berlaku sampai ' + new Date(l.expires_at).toLocaleDateString('id-ID') : 'seumur hidup'}</span></div>
          <div class="row" style="margin-top:10px"><code class="key" id="key-${l.id}">••••-••••-••••-${esc(l.key_last4)}</code>
            <button class="ghost sm" data-reveal="${l.id}">Tampilkan kunci</button>
            <button class="ghost sm" data-copy="${l.id}">Salin</button></div>
          <p class="muted" style="margin:8px 0 4px">Perangkat aktif ${l.active_devices} / ${l.max_devices}</p>
          <table><tr><th>Perangkat</th><th>Diaktivasi</th><th>Terakhir aktif</th><th>Status</th><th></th></tr>
            ${(l.devices || []).map((dv) => `<tr><td>${esc(dv.name || 'Android')}</td><td>${dv.activated_at ? new Date(dv.activated_at).toLocaleString('id-ID') : '-'}</td>
              <td>${dv.last_seen_at ? new Date(dv.last_seen_at).toLocaleString('id-ID') : '-'}</td>
              <td>${dv.revoked_at ? '<span class="pill err">Dicabut</span>' : '<span class="pill ok">Aktif</span>'}</td>
              <td>${dv.revoked_at ? '' : `<button class="danger sm" data-revoke="${l.id}:${dv.id}">Cabut</button>`}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Belum ada perangkat. Aktivasi dari aplikasi Android.</td></tr>'}
          </table>
          <details style="margin-top:12px"><summary class="muted" style="cursor:pointer">Pindahkan perangkat ke HP baru</summary>
            <p class="muted">Di HP baru, buka aplikasi → layar lisensi menampilkan <b>ID perangkat</b>. Tempel di sini lalu pilih perangkat lama yang akan dicabut.</p>
            <label>ID perangkat baru</label><input id="newDev-${l.id}" placeholder="mis. a1b2c3d4e5f6">
            <label>Nama perangkat baru</label><input id="newName-${l.id}" placeholder="HP baru">
            <label>Cabut perangkat lama</label>
            <select id="oldDev-${l.id}">${(l.devices || []).filter((x) => !x.revoked_at).map((x) => `<option value="${x.id}">${esc(x.name || 'Android')}</option>`).join('')}</select>
            <div style="margin-top:10px"><button class="primary sm" data-transfer="${l.id}">Pindahkan</button></div>
          </details>
        </div>`).join('')}
      <h2>Riwayat pembelian</h2>
      <div class="card">
        ${orders.length === 0 ? '<p class="muted" style="margin:0">Belum ada pembelian.</p>' : `<table><tr><th>Pesanan</th><th>Tanggal</th><th>Jumlah</th><th>Status</th><th></th></tr>
          ${orders.map((o) => `<tr><td>${esc(o.code)}</td><td>${new Date(o.created_at).toLocaleString('id-ID')}</td><td>${rp(o.amount)}</td>
            <td><span class="pill ${o.status === 'paid' ? 'ok' : o.status === 'pending' ? 'warn' : 'err'}">${orderLabel[o.status] || o.status}</span></td>
            <td>${o.status === 'pending' && o.payment_url ? `<a class="btn ghost sm" href="${esc(o.payment_url)}" target="_blank">Lanjutkan bayar</a>` : ''}</td></tr>`).join('')}
          </table>`}
      </div>`;
    bindAccount();
}

function bindAccount() {
    document.querySelectorAll('[data-auth]').forEach((b) => b.onclick = () => openAuth(b.dataset.auth));
    $('#logoutBtn')?.addEventListener('click', async () => { await api('/auth', { method: 'POST', body: JSON.stringify({ action: 'logout' }) }); state.data = null; await loadState(); });
    document.querySelectorAll('[data-reveal]').forEach((b) => b.onclick = async () => {
        const id = b.dataset.reveal; const r = await api('/account/license/' + id + '/key');
        if (r.ok) $('#key-' + id).textContent = r.body.key; else alert(r.body?.error || 'Gagal mengambil kunci');
    });
    document.querySelectorAll('[data-copy]').forEach((b) => b.onclick = async () => {
        const id = b.dataset.copy; let txt = $('#key-' + id).textContent;
        if (txt.startsWith('••')) { const r = await api('/account/license/' + id + '/key'); if (r.ok) { txt = r.body.key; $('#key-' + id).textContent = txt; } }
        if (txt && !txt.startsWith('••')) { await navigator.clipboard.writeText(txt); b.textContent = 'Tersalin'; setTimeout(() => b.textContent = 'Salin', 1500); }
    });
    document.querySelectorAll('[data-revoke]').forEach((b) => b.onclick = async () => {
        const [lid, did] = b.dataset.revoke.split(':');
        if (!confirm('Cabut perangkat ini? Perangkat tersebut harus aktivasi ulang.')) return;
        await api(`/account/license/${lid}/devices/${did}/revoke`, { method: 'POST' }); await loadState();
    });
    document.querySelectorAll('[data-transfer]').forEach((b) => b.onclick = async () => {
        const lid = b.dataset.transfer; const nid = $('#newDev-' + lid).value.trim(); const nn = $('#newName-' + lid).value.trim(); const old = $('#oldDev-' + lid).value;
        if (!nid) return alert('Isi ID perangkat baru.');
        const r = await api(`/account/license/${lid}/transfer`, { method: 'POST', body: JSON.stringify({ old_device_id: +old, new_device_id: nid, new_device_name: nn }) });
        if (!r.ok) return alert(r.body?.error || 'Gagal memindahkan perangkat');
        await loadState();
    });
}

function openAuth(mode) {
    $('#modalRoot').innerHTML = `
      <div class="modal-bg"><div class="card modal" onclick="event.stopPropagation()">
        <h3>${mode === 'login' ? 'Masuk' : 'Daftar akun'}</h3>
        ${mode === 'register' ? '<label>Nama</label><input id="f-name" placeholder="Nama kamu">' : ''}
        <label>Email</label><input id="f-email" type="email" placeholder="you@example.com">
        <label>Kata sandi</label><input id="f-pass" type="password" minlength="8" placeholder="Minimal 8 karakter">
        <div id="f-err" class="notice err hidden"></div>
        <div class="row" style="margin-top:14px"><button class="primary" id="f-submit">${mode === 'login' ? 'Masuk' : 'Daftar'}</button><button class="ghost" id="f-cancel">Batal</button></div>
      </div></div>`;
    $('#f-cancel').onclick = () => $('#modalRoot').innerHTML = '';
    $('#f-submit').onclick = async () => {
        const payload = { action: mode, email: $('#f-email').value.trim(), password: $('#f-pass').value };
        if (mode === 'register') payload.name = $('#f-name').value.trim();
        const r = await api('/auth', { method: 'POST', body: JSON.stringify(payload) });
        if (!r.ok || !r.body?.user) { const e = $('#f-err'); e.textContent = r.body?.error || 'Gagal memproses akun'; e.classList.remove('hidden'); return; }
        $('#modalRoot').innerHTML = ''; await loadState();
    };
}

async function buy() {
    const msg = $('#buyMsg');
    const d = state.data;
    if (!d?.user) { openAuth('register'); return; }
    msg.classList.remove('hidden'); msg.className = 'notice warn'; msg.textContent = 'Membuat transaksi…';
    const r = await api('/checkout', { method: 'POST', body: JSON.stringify({}) });
    if (!r.ok) { msg.className = 'notice err'; msg.textContent = r.body?.error || 'Gagal membuat pesanan'; return; }
    const { order, snap_token, client_key, snap_js } = r.body;
    msg.className = 'notice ok'; msg.textContent = `Pesanan ${order.code} dibuat. Menyiapkan halaman pembayaran…`;
    const done = async () => {
        for (let i = 0; i < 60; i++) {
            const s = await api('/checkout/' + order.id);
            if (s.body?.order?.status === 'paid') { msg.className = 'notice ok'; msg.textContent = 'Pembayaran terverifikasi server. Kunci aktivasi sudah terbit di daftar lisensi.'; await loadState(); return; }
            if (['expired', 'failed'].includes(s.body?.order?.status)) { msg.className = 'notice err'; msg.textContent = 'Pembayaran ' + s.body.order.status + '.'; await loadState(); return; }
            await new Promise((res) => setTimeout(res, 3000));
        }
        msg.className = 'notice warn'; msg.textContent = 'Status belum lunas. Halaman ini akan diperbarui saat kamu muat ulang.';
    };
    const loadSnap = () => new Promise((res, rej) => { const s = document.createElement('script'); s.src = snap_js; s.setAttribute('data-client-key', client_key || ''); s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    try {
        await loadSnap();
        window.snap.pay(snap_token, { onSuccess: done, onPending: done, onError: () => { msg.className = 'notice err'; msg.textContent = 'Pembayaran gagal di penyedia.'; }, onClose: done });
    } catch (e) { msg.className = 'notice warn'; msg.textContent = 'Snap.js gagal dimuat. Gunakan tautan pembayaran: ' + (order.payment_url || '-'); }
}

$('#buyBtn').addEventListener('click', buy);
loadState();
</script>
</body>
</html>
