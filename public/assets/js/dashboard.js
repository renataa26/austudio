// Dashboard creator: overview, template list, analytics, profil, logout.
(async function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  // ---------- Auth guard ----------
  let me = null;
  try {
    me = await api('api/auth.php?action=me');
  } catch (e) { /* ditangani di bawah */ }
  if (!me || !me.creator) {
    toast('Silakan login dulu.', 'err');
    setTimeout(() => { location.href = 'index.php?page=creator'; }, 900);
    return;
  }
  const creator = me.creator;
  $('dashName').textContent = creator.display_name;
  $('dashUsername').textContent = '@' + creator.username;
  const av = $('dashAvatar');
  av.textContent = (creator.display_name || '?').charAt(0).toUpperCase();
  av.style.background = creator.avatar_color || '#F8C8DC';
  $('pfName').value = creator.display_name;
  $('pfBio').value = creator.bio || '';
  $('pfColor').value = creator.avatar_color || '#F8C8DC';
  $('pfEmail').value = creator.email;

  // ---------- Navigasi view ----------
  document.querySelectorAll('.dash-link[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.dash-link[data-view]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.dash-view').forEach((v) => v.hidden = true);
      $('view-' + btn.dataset.view).hidden = false;
    });
  });

  $('btnLogout').addEventListener('click', async () => {
    try { await api('api/auth.php?action=logout', { method: 'POST' }); } catch (e) {}
    location.href = 'index.php?page=home';
  });

  // ---------- Data ----------
  let stats = null;
  try {
    stats = await api('api/stats.php?action=mine');
  } catch (e) { toast(e.message, 'err'); return; }

  $('stTotal').textContent = stats.summary.total_templates;
  $('stPublic').textContent = stats.summary.public_count;
  $('stDraft').textContent = stats.summary.draft_count;
  $('stUses').textContent = formatNum(stats.summary.total_uses);

  function formatNum(n) {
    return n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n);
  }

  // ---------- Chart (canvas murni, tanpa library) ----------
  function barChart(canvas, data, color1, color2) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.clientWidth * 2;
    const H = canvas.height = 300;
    ctx.scale(1, 1);
    const max = Math.max(...data.map((d) => d.count), 1);
    const pad = 30, bw = (W - pad * 2) / data.length;
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, color1);
    grd.addColorStop(1, color2);
    data.forEach((d, i) => {
      const h = (d.count / max) * (H - 70);
      const x = pad + i * bw + bw * 0.15;
      const y = H - 30 - h;
      const r = Math.min(10, bw * 0.3);
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.roundRect(x, y, bw * 0.7, h + 12, [r, r, 0, 0]);
      ctx.fill();
      if (data.length <= 15 && d.count > 0) {
        ctx.fillStyle = '#7a6b85';
        ctx.font = '600 16px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.count, x + bw * 0.35, y - 8);
      }
    });
    // label x
    ctx.fillStyle = '#7a6b85';
    ctx.font = '600 14px Nunito, sans-serif';
    ctx.textAlign = 'center';
    data.forEach((d, i) => {
      if (data.length > 8 && i % 2) return;
      const lbl = d.date ? d.date.slice(5) : d.week ? d.week.slice(5) : '';
      ctx.fillText(lbl, pad + i * bw + bw * 0.5, H - 8);
    });
  }

  barChart($('ovChart'), stats.daily, '#f6a8c9', '#d9a6f0');
  barChart($('anDaily'), stats.daily, '#a8c8f6', '#9de0c8');
  barChart($('anWeekly'), stats.weekly, '#d9a6f0', '#9db8f6');

  // ---------- Top template ----------
  if (stats.top) {
    const t = stats.top;
    const u = t.thumb_path ? 'public/media.php?path=' + encodeURIComponent(t.thumb_path) : null;
    $('ovTopRow').innerHTML =
      '<div class="top-tpl-thumb" style="' + (u ? "background-image:url('" + u + "')" : '') + '"></div>' +
      '<div><b></b><p></p></div>';
    $('ovTopRow b').textContent = t.name;
    $('ovTopRow p').textContent = t.use_count + 'x dipakai';
  } else {
    $('ovTop').innerHTML = '<h3>Template paling populer</h3><p class="empty-note">Belum ada template. Buat yang pertama!</p>';
  }

  // ---------- My templates ----------
  function renderMyTemplates() {
    const list = $('myTplList');
    list.innerHTML = '';
    if (!stats.templates.length) {
      list.innerHTML = '<p class="empty-note">Belum ada template. Klik "Buat Baru" untuk mulai.</p>';
      return;
    }
    stats.templates.forEach((t) => {
      const u = t.thumb_path ? 'public/media.php?path=' + encodeURIComponent(t.thumb_path) : null;
      const row = document.createElement('div');
      row.className = 'my-tpl-row';
      row.innerHTML =
        '<div class="mt-thumb" style="' + (u ? "background-image:url('" + u + "')" : '') + '"></div>' +
        '<div class="my-tpl-info"><b></b>' +
        '<div class="my-tpl-meta"><span class="status-pill status-' + t.status + '"></span>' +
        '<span>' + t.category + '</span><span>' + t.use_count + 'x dipakai</span></div></div>' +
        '<div class="my-tpl-actions">' +
        '<button class="btn btn-ghost act-edit">Edit</button>' +
        '<button class="btn btn-ghost act-status"></button>' +
        '<button class="btn btn-danger act-del">Hapus</button></div>';
      row.querySelector('.my-tpl-info b').textContent = t.name;
      row.querySelector('.status-pill').textContent = { public: 'Public', draft: 'Draft', private: 'Private' }[t.status];
      const btnStatus = row.querySelector('.act-status');
      btnStatus.textContent = t.status === 'public' ? 'Jadikan Private' : 'Publikasikan';
      row.querySelector('.act-edit').addEventListener('click', () => {
        location.href = 'index.php?page=editor&id=' + t.id;
      });
      btnStatus.addEventListener('click', async () => {
        const next = t.status === 'public' ? 'private' : 'public';
        try {
          await api('api/templates.php?action=update&id=' + t.id, {
            method: 'POST', body: JSON.stringify({ status: next }),
          });
          toast(next === 'public' ? 'Template dipublikasikan.' : 'Template dijadikan private.');
          setTimeout(() => location.reload(), 700);
        } catch (e) { toast(e.message, 'err'); }
      });
      row.querySelector('.act-del').addEventListener('click', async () => {
        if (!confirm('Hapus template "' + t.name + '"? Tindakan ini tidak bisa dibatalkan.')) return;
        try {
          await api('api/templates.php?action=delete&id=' + t.id, { method: 'POST' });
          toast('Template dihapus.');
          setTimeout(() => location.reload(), 700);
        } catch (e) { toast(e.message, 'err'); }
      });
      list.appendChild(row);
    });
  }
  renderMyTemplates();

  // ---------- Analytics per template ----------
  const anList = $('anTplList');
  if (!stats.templates.length) {
    anList.innerHTML = '<p class="empty-note">Belum ada data.</p>';
  } else {
    const maxUse = Math.max(...stats.templates.map((t) => t.use_count), 1);
    stats.templates.forEach((t) => {
      const row = document.createElement('div');
      row.className = 'an-row';
      row.innerHTML = '<span></span><b></b><div class="an-bar"><i></i></div>';
      row.querySelector('span').textContent = t.name;
      row.querySelector('b').textContent = t.use_count + 'x';
      const bar = row.querySelector('.an-bar i');
      bar.style.width = Math.max(4, (t.use_count / maxUse) * 100) + '%';
      anList.appendChild(row);
    });
  }

  // ---------- Profil ----------
  $('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('api/auth.php?action=profile', {
        method: 'POST',
        body: JSON.stringify({
          display_name: $('pfName').value,
          bio: $('pfBio').value,
          avatar_color: $('pfColor').value,
        }),
      });
      toast('Profil disimpan!');
      setTimeout(() => location.reload(), 800);
    } catch (ex) { toast(ex.message, 'err'); }
  });
})();
