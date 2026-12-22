// Galeri template: search, filter, sorting, preview modal.
(function () {
  'use strict';

  const grid = document.getElementById('galleryGrid');
  const empty = document.getElementById('galleryEmpty');
  const q = document.getElementById('q');
  const sort = document.getElementById('sort');
  const catChips = document.getElementById('catChips');
  const modal = document.getElementById('tplModal');
  let state = { q: '', category: '', sort: 'new' };
  let debounce;

  // Muat kategori dari API
  api('api/templates.php?action=categories')
    .then((d) => {
      d.categories.forEach((c) => {
        const b = document.createElement('button');
        b.className = 'cat-chip';
        b.dataset.cat = c;
        b.textContent = c;
        catChips.appendChild(b);
      });
    })
    .catch(() => {});

  catChips.addEventListener('click', (e) => {
    const chip = e.target.closest('.cat-chip');
    if (!chip) return;
    catChips.querySelectorAll('.cat-chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    state.category = chip.dataset.cat;
    load();
  });

  q.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => { state.q = q.value.trim(); load(); }, 320);
  });
  sort.addEventListener('change', () => { state.sort = sort.value; load(); });

  function card(t) {
    const thumb = t.thumb_path || t.frame_path
      ? 'public/media.php?path=' + encodeURIComponent(t.thumb_path || t.frame_path)
      : null;
    const a = document.createElement('a');
    a.className = 'tpl-card';
    a.href = '#';
    a.innerHTML =
      '<div class="tpl-thumb" style="' + (thumb ? "background-image:url('" + thumb + "')" : "background:#f6dfe9") + '">' +
      '<span class="tpl-shots">' + t.slots.length + ' foto</span></div>' +
      '<div class="tpl-info"><h3></h3><p class="tpl-meta"><span class="tpl-cat"></span><span class="tpl-uses"></span></p></div>';
    a.querySelector('h3').textContent = t.name;
    a.querySelector('.tpl-cat').textContent = t.category;
    a.querySelector('.tpl-uses').textContent = t.use_count + 'x dipakai';
    a.addEventListener('click', (e) => { e.preventDefault(); openPreview(t); });
    return a;
  }

  async function load() {
    grid.innerHTML = '<div class="gallery-loading">Memuat template...</div>';
    empty.hidden = true;
    try {
      const params = new URLSearchParams({ action: 'list', q: state.q, category: state.category, sort: state.sort });
      const d = await api('api/templates.php?' + params);
      grid.innerHTML = '';
      if (!d.templates.length) { empty.hidden = false; return; }
      d.templates.forEach((t, i) => {
        const c = card(t);
        c.style.animationDelay = Math.min(i * 0.05, 0.5) + 's';
        grid.appendChild(c);
      });
    } catch (err) {
      grid.innerHTML = '<div class="gallery-loading">Gagal memuat: ' + err.message + '</div>';
    }
  }

  function openPreview(t) {
    const thumb = t.thumb_path || t.frame_path
      ? 'public/media.php?path=' + encodeURIComponent(t.thumb_path || t.frame_path)
      : null;
    const mThumb = document.getElementById('mThumb');
    mThumb.style.backgroundImage = thumb ? "url('" + thumb + "')" : 'none';
    mThumb.style.background = thumb ? '' : '#f6dfe9';
    document.getElementById('mName').textContent = t.name;
    document.getElementById('mCat').textContent = t.category;
    document.getElementById('mDesc').textContent = t.description || 'Template photostrip oleh ' + t.creator_name + '.';
    document.getElementById('mCreator').textContent = t.creator_name;
    document.getElementById('mUses').textContent = t.use_count + 'x';
    document.getElementById('mShots').textContent = t.slots.length + ' foto';
    document.getElementById('mLayout').textContent = { strip: 'Strip', grid: 'Grid', collage: 'Kolase' }[t.layout] || t.layout;
    document.getElementById('mUse').href = 'index.php?page=booth&template=' + t.id;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  modal.addEventListener('click', (e) => {
    if (e.target.hasAttribute('data-close') || e.target.closest('[data-close]')) {
      modal.hidden = true;
      document.body.style.overflow = '';
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) { modal.hidden = true; document.body.style.overflow = ''; }
  });

  load();
})();
