// Editor template: canvas visual, drag/resize slot, undo/redo, upload frame, save/publish.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  const state = {
    id: null,
    name: '',
    category: 'Cute Pastel',
    description: '',
    layout: 'strip',
    canvasW: 600,
    canvasH: 1800,
    slots: [],
    frame: null,          // dataURL frame baru (jika diupload)
    framePath: null,      // path frame existing
    sel: -1,
    history: [],
    future: [],
    sampleOn: false,
    sampleImgs: [],
  };

  const edCanvas = $('edCanvas');
  const edSlots = $('edSlots');

  // ---------- Muat data edit ----------
  if (window.EDIT_TEMPLATE) {
    const E = window.EDIT_TEMPLATE;
    state.id = E.id;
    state.name = E.name;
    state.category = E.category;
    state.description = E.description || '';
    state.layout = E.layout || 'strip';
    state.canvasW = E.canvas_w;
    state.canvasH = E.canvas_h;
    state.slots = (E.slots || []).map((s) => ({ x: s.x, y: s.y, w: s.w, h: s.h, r: s.r || 0 }));
    state.framePath = E.frame_path || null;
    document.getElementById('edTitle').innerHTML = 'Edit template <span class="grad-text">' + escapeHtml(E.name) + '</span>';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // ---------- Form fields ----------
  $('edName').value = state.name;
  $('edCategory').value = state.category;
  $('edDesc').value = state.description;
  $('edLayout').value = state.layout;
  $('edW').value = state.canvasW;
  $('edH').value = state.canvasH;
  if (state.framePath) {
    $('edFrame').src = 'public/media.php?path=' + encodeURIComponent(state.framePath);
    $('edFrame').hidden = false;
    $('uploadLabel').textContent = 'Ganti frame PNG (sudah ada)';
  }

  $('edW').addEventListener('input', () => { state.canvasW = parseInt($('edW').value, 10) || 600; render(); });
  $('edH').addEventListener('input', () => { state.canvasH = parseInt($('edH').value, 10) || 1800; render(); });
  $('edName').addEventListener('input', () => { state.name = $('edName').value; });
  $('edCategory').addEventListener('change', () => { state.category = $('edCategory').value; });
  $('edDesc').addEventListener('input', () => { state.description = $('edDesc').value; });
  $('edLayout').addEventListener('change', () => { state.layout = $('edLayout').value; });

  document.querySelectorAll('.preset-row .btn').forEach((b) => {
    b.addEventListener('click', () => {
      state.canvasW = parseInt(b.dataset.pw, 10);
      state.canvasH = parseInt(b.dataset.ph, 10);
      $('edW').value = state.canvasW;
      $('edH').value = state.canvasH;
      render();
    });
  });

  // ---------- Undo/redo ----------
  function pushHistory() {
    state.history.push(JSON.stringify(state.slots));
    if (state.history.length > 60) state.history.shift();
    state.future = [];
  }
  function undo() {
    if (!state.history.length) return;
    state.future.push(JSON.stringify(state.slots));
    state.slots = JSON.parse(state.history.pop());
    state.sel = -1;
    render();
  }
  function redo() {
    if (!state.future.length) return;
    state.history.push(JSON.stringify(state.slots));
    state.slots = JSON.parse(state.future.pop());
    state.sel = -1;
    render();
  }
  $('btnUndo').addEventListener('click', undo);
  $('btnRedo').addEventListener('click', redo);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    if (e.key === 'Delete' && state.sel >= 0) { deleteSlot(state.sel); }
  });

  // ---------- Slot CRUD ----------
  $('btnAddSlot').addEventListener('click', () => {
    if (state.slots.length >= 12) { toast('Maksimal 12 slot.', 'err'); return; }
    pushHistory();
    const n = state.slots.length;
    const y = 0.05 + n * 0.09;
    state.slots.push({ x: 0.1, y: Math.min(y, 0.85), w: 0.8, h: 0.08, r: 0.05 });
    state.sel = state.slots.length - 1;
    render();
  });

  function deleteSlot(i) {
    if (state.slots.length <= 1) { toast('Minimal 1 slot.', 'err'); return; }
    pushHistory();
    state.slots.splice(i, 1);
    state.sel = -1;
    render();
  }
  $('btnDelSlot').addEventListener('click', () => {
    if (state.sel < 0) { toast('Pilih slot dulu.', 'err'); return; }
    deleteSlot(state.sel);
  });

  // ---------- Render ----------
  function render() {
    edCanvas.style.width = '100%';
    edCanvas.style.aspectRatio = state.canvasW + ' / ' + state.canvasH;
    edCanvas.style.maxWidth = '420px';
    edSlots.innerHTML = '';
    state.slots.forEach((s, i) => {
      const d = document.createElement('div');
      d.className = 'editor-slot' + (i === state.sel ? ' sel' : '') + (state.sampleImgs[i] ? ' has-photo' : '');
      d.style.left = (s.x * 100) + '%';
      d.style.top = (s.y * 100) + '%';
      d.style.width = (s.w * 100) + '%';
      d.style.height = (s.h * 100) + '%';
      d.style.borderRadius = ((s.r || 0) * 100) + '%';
      d.dataset.idx = i;
      d.innerHTML = '<span class="es-num">' + (i + 1) + '</span>';
      if (state.sampleOn && state.sampleImgs[i]) {
        const im = document.createElement('img');
        im.className = 'sample-photo';
        im.src = state.sampleImgs[i];
        d.appendChild(im);
      }
      const h = document.createElement('div');
      h.className = 'es-handle';
      h.title = 'Resize';
      d.appendChild(h);
      const del = document.createElement('button');
      del.className = 'es-del';
      del.textContent = '×';
      del.title = 'Hapus slot';
      del.addEventListener('click', (e) => { e.stopPropagation(); deleteSlot(i); });
      d.appendChild(del);

      // pilih slot
      d.addEventListener('pointerdown', (e) => {
        if (e.target === h) return; // handle punya handler sendiri
        selectSlot(i);
      });
      attachDrag(d, i);
      attachResize(h, i);
      edSlots.appendChild(d);
    });
    $('slotCount').textContent = '(' + state.slots.length + '/12)';
    renderSlotProps();
  }

  function selectSlot(i) {
    state.sel = i;
    edSlots.querySelectorAll('.editor-slot').forEach((el, k) => el.classList.toggle('sel', k === i));
    renderSlotProps();
  }

  function renderSlotProps() {
    const props = $('slotProps');
    if (state.sel < 0 || !state.slots[state.sel]) { props.hidden = true; return; }
    props.hidden = false;
    const s = state.slots[state.sel];
    $('propX').value = Math.round(s.x * 100);
    $('propY').value = Math.round(s.y * 100);
    $('propW').value = Math.round(s.w * 100);
    $('propH').value = Math.round(s.h * 100);
    $('propR').value = Math.round((s.r || 0) * 100);
    $('propXVal').textContent = Math.round(s.x * 100) + '%';
    $('propYVal').textContent = Math.round(s.y * 100) + '%';
    $('propWVal').textContent = Math.round(s.w * 100) + '%';
    $('propHVal').textContent = Math.round(s.h * 100) + '%';
    $('propRVal').textContent = Math.round((s.r || 0) * 100) + '%';
  }

  [['propX', 'x'], ['propY', 'y'], ['propW', 'w'], ['propH', 'h'], ['propR', 'r']].forEach(([id, key]) => {
    $(id).addEventListener('input', () => {
      if (state.sel < 0) return;
      const v = parseInt($(id).value, 10) / 100;
      const prev = JSON.stringify(state.slots);
      state.slots[state.sel][key] = v;
      // clamp
      const s = state.slots[state.sel];
      if (key === 'x') s.x = Math.min(s.x, 1 - s.w);
      if (key === 'y') s.y = Math.min(s.y, 1 - s.h);
      if (key === 'w') { s.w = Math.min(s.w, 1 - s.x); }
      if (key === 'h') { s.h = Math.min(s.h, 1 - s.y); }
      state.history.push(prev); if (state.history.length > 60) state.history.shift(); state.future = [];
      render();
    });
  });

  // ---------- Drag slot ----------
  function attachDrag(el, i) {
    el.addEventListener('pointerdown', (e) => {
      if (e.target.classList.contains('es-handle') || e.target.classList.contains('es-del')) return;
      e.preventDefault();
      selectSlot(i);
      const rect = edCanvas.getBoundingClientRect();
      const startX = e.clientX, startY = e.clientY;
      const orig = { ...state.slots[i] };
      const snapshot = JSON.stringify(state.slots);
      let moved = false;
      const scaleW = rect.width, scaleH = rect.height;
      const mv = (ev) => {
        moved = true;
        const dx = (ev.clientX - startX) / scaleW;
        const dy = (ev.clientY - startY) / scaleH;
        const s = state.slots[i];
        s.x = clamp(orig.x + dx, 0, 1 - s.w);
        s.y = clamp(orig.y + dy, 0, 1 - s.h);
        render();
      };
      const up = () => {
        if (moved) { state.history.push(snapshot); if (state.history.length > 60) state.history.shift(); state.future = []; }
        window.removeEventListener('pointermove', mv);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', mv);
      window.addEventListener('pointerup', up);
    });
  }

  function attachResize(handle, i) {
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      selectSlot(i);
      const rect = edCanvas.getBoundingClientRect();
      const startX = e.clientX, startY = e.clientY;
      const orig = { ...state.slots[i] };
      const snapshot = JSON.stringify(state.slots);
      let resized = false;
      const mv = (ev) => {
        resized = true;
        const s = state.slots[i];
        s.w = clamp(orig.w + (ev.clientX - startX) / rect.width, 0.02, 1 - s.x);
        s.h = clamp(orig.h + (ev.clientY - startY) / rect.height, 0.02, 1 - s.y);
        render();
      };
      const up = () => {
        if (resized) { state.history.push(snapshot); if (state.history.length > 60) state.history.shift(); state.future = []; }
        window.removeEventListener('pointermove', mv);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', mv);
      window.addEventListener('pointerup', up);
    });
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ---------- Upload frame ----------
  const zone = $('uploadZone');
  const fileInput = $('frameFile');
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('dragover'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('dragover');
    if (e.dataTransfer.files[0]) loadFrame(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', () => { if (fileInput.files[0]) loadFrame(fileInput.files[0]); });

  function loadFrame(file) {
    if (!/image\/(png|jpeg|webp)/.test(file.type)) { toast('Format harus PNG/JPG/WebP.', 'err'); return; }
    if (file.size > 15 * 1024 * 1024) { toast('Maksimal 15 MB.', 'err'); return; }
    const rd = new FileReader();
    rd.onload = () => {
      state.frame = rd.result;
      state.framePath = null;
      const im = $('edFrame');
      im.src = rd.result;
      im.hidden = false;
      $('uploadLabel').textContent = 'Ganti frame (' + file.name + ')';
      toast('Frame dimuat.');
    };
    rd.readAsDataURL(file);
  }

  // ---------- Preview foto contoh ----------
  $('btnSample').addEventListener('click', () => {
    state.sampleOn = !state.sampleOn;
    if (state.sampleOn && !state.sampleImgs.length) {
      // foto contoh: dua gradient dataURL
      const mk = (c1, c2) => {
        const c = document.createElement('canvas');
        c.width = 400; c.height = 300;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 400, 300);
        g.addColorStop(0, c1);
        g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 400, 300);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.arc(300, 90, 55, 0, 7); ctx.fill();
        return c.toDataURL('image/png');
      };
      state.sampleImgs = state.slots.map((_, i) => mk(i % 2 ? '#f6a8c9' : '#a8c8f6', i % 2 ? '#d9a6f0' : '#9de0c8'));
    }
    render();
    $('btnSample').textContent = state.sampleOn ? 'Hilangkan Foto' : 'Preview Foto';
  });

  // ---------- Validasi ----------
  function validate() {
    if (state.name.trim().length < 2) return 'Nama template minimal 2 karakter.';
    if (!state.frame && !state.framePath) return 'Upload frame PNG transparan dulu.';
    if (!state.slots.length) return 'Tambahkan minimal 1 slot foto.';
    for (let i = 0; i < state.slots.length; i++) {
      const s = state.slots[i];
      if (s.w < 0.03 || s.h < 0.03) return 'Slot #' + (i + 1) + ' terlalu kecil.';
      if (s.x + s.w > 1.001 || s.y + s.h > 1.001) return 'Slot #' + (i + 1) + ' keluar dari kanvas.';
    }
    return null;
  }

  // ---------- Save / publish ----------
  function payload(status) {
    return {
      name: state.name.trim(),
      category: state.category,
      description: state.description.trim(),
      layout: state.layout,
      canvas_w: state.canvasW,
      canvas_h: state.canvasH,
      slots: state.slots,
      frame: state.frame || undefined,
      status,
    };
  }

  async function save(status, btn) {
    const err = validate();
    if (err) { toast(err, 'err'); return; }
    const old = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Menyimpan...';
    try {
      let d;
      if (state.id) {
        d = await api('api/templates.php?action=update&id=' + state.id, {
          method: 'POST', body: JSON.stringify(payload(status)),
        });
      } else {
        d = await api('api/templates.php?action=create', {
          method: 'POST', body: JSON.stringify(payload(status)),
        });
        state.id = d.template.id;
      }
      const note = $('saveNote');
      note.hidden = false;
      note.textContent = status === 'public'
        ? 'Template "' + d.template.name + '" sudah dipublikasikan!'
        : 'Draft tersimpan. Temukan di Dashboard → My Templates.';
      toast(status === 'public' ? 'Template dipublikasikan!' : 'Draft disimpan!');
      // refresh path frame agar edit lanjutan tidak kirim ulang frame
      state.frame = null;
      state.framePath = d.template.frame_path;
      $('uploadLabel').textContent = 'Ganti frame PNG (sudah ada)';
      history.replaceState(null, '', 'index.php?page=editor&id=' + state.id);
    } catch (e) {
      toast(e.message, 'err');
    } finally {
      btn.disabled = false;
      btn.textContent = old;
    }
  }

  $('btnSaveDraft').addEventListener('click', (e) => save('draft', e.currentTarget));
  $('btnPublish').addEventListener('click', (e) => save('public', e.currentTarget));

  render();
})();
