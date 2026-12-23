// Photobooth: kamera, countdown, upload, filter, komposisi slot, unduh PNG.
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const video = $('video');
  const els = {
    stepTemplate: $('stepTemplate'), stepCapture: $('stepCapture'),
    stepCompose: $('stepCompose'), stepResult: $('stepResult'),
    btnPickTemplate: $('btnPickTemplate'), tplList: $('tplList'),
    btnChangeTpl: $('btnChangeTpl'), stepTemplate: $('stepTemplate'),
    btnMirror: $('btnMirror'),
    tplThumb: $('tplThumb'), tplName: $('tplName'), tplMeta: $('tplMeta'),
    shotCount: $('shotCount'), countdown: $('countdown'), camSelect: $('camSelect'),
    btnStartCam: $('btnStartCam'), btnShoot: $('btnShoot'), btnStopCam: $('btnStopCam'),
    btnSwitchCam: $('btnSwitchCam'), fileInput: $('fileInput'),
    shotsGrid: $('shotsGrid'), shotsEmpty: $('shotsEmpty'), shotsProgress: $('shotsProgress'),
    btnToCompose: $('btnToCompose'), btnResetShots: $('btnResetShots'),
    cameraView: $('cameraView'), cameraHint: $('cameraHint'),
    countdownOverlay: $('countdownOverlay'), countdownNum: $('countdownNum'), flash: $('flash'),
    filterSelect: $('filterSelect'), stripFrame: $('stripFrame'), stripSlots: $('stripSlots'),
    slotList: $('slotList'), zoomRow: $('zoomRow'), zoomRange: $('zoomRange'),
    btnBackShots: $('btnBackShots'), btnGenerate: $('btnGenerate'),
    resultCanvas: $('resultCanvas'), btnDownload: $('btnDownload'), btnShare: $('btnShare'),
    btnEditAgain: $('btnEditAgain'), btnNewSession: $('btnNewSession'),
  };

  // ---------- State ----------
  const state = {
    template: null,          // template terpilih (dari API)
    stream: null,
    devices: [],
    deviceIdx: 0,
    shots: [],               // [{img: HTMLImageElement, dataUrl, filter, offsetX, offsetY, zoom, flipped}]
    activeSlot: 0,
    filters: {
      none: 'none',
      bw: 'grayscale(1) contrast(1.06)',
      warm: 'sepia(.28) saturate(1.18) brightness(1.04)',
      cool: 'saturate(.92) hue-rotate(10deg) brightness(1.03)',
      fade: 'contrast(.86) brightness(1.1) saturate(.78)',
      dreamy: 'saturate(1.12) brightness(1.08) contrast(.92) hue-rotate(-6deg)',
    },
    busy: false,
    mirror: true,
  };

  const FILTER_CSS = state.filters;

  // ---------- Step navigation ----------
  function showStep(name) {
    for (const k of ['stepTemplate', 'stepCapture', 'stepCompose', 'stepResult']) {
      els[k].hidden = k !== name;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Template ----------
  function thumbUrl(t) {
    const p = t.thumb_path || t.frame_path;
    return p ? 'public/media.php?path=' + encodeURIComponent(p) : null;
  }

  async function loadTemplate(id) {
    const d = await api('api/templates.php?action=detail&id=' + id);
    state.template = d.template;
    renderCurrentTemplate();
    if (state.shots.length) buildCompose();
    showStep('stepCapture');
  }

  function renderCurrentTemplate() {
    const t = state.template;
    if (!t) return;
    const u = thumbUrl(t);
    els.tplThumb.style.backgroundImage = u ? "url('" + u + "')" : 'none';
    els.tplName.textContent = t.name;
    els.tplMeta.textContent = t.slots.length + ' slot foto · ' + t.category + ' · oleh ' + t.creator_name;
    els.shotCount.textContent = t.slots.length + ' foto (sesuai template)';
    buildStripSlots();
  }

  async function toggleTemplateList() {
    if (!els.tplList.hidden && els.tplList.dataset.loaded) { els.tplList.hidden = true; return; }
    els.tplList.hidden = false;
    els.tplList.innerHTML = '<div class="gallery-loading">Memuat...</div>';
    try {
      const d = await api('api/templates.php?action=list&sort=popular');
      els.tplList.innerHTML = '';
      d.templates.forEach((t) => {
        const u = thumbUrl(t);
        const item = document.createElement('div');
        item.className = 'booth-tpl-item' + (state.template && state.template.id === t.id ? ' sel' : '');
        item.innerHTML = '<div class="bi-thumb" style="' + (u ? "background-image:url('" + u + "')" : '') + '"></div><span></span>';
        item.querySelector('span').textContent = t.name;
        item.addEventListener('click', () => {
          els.tplList.hidden = true;
          loadTemplate(t.id).catch((e) => toast(e.message, 'err'));
        });
        els.tplList.appendChild(item);
      });
      if (!d.templates.length) els.tplList.innerHTML = '<p class="empty-note">Belum ada template publik.</p>';
      els.tplList.dataset.loaded = '1';
    } catch (e) {
      els.tplList.innerHTML = '<p class="empty-note">Gagal memuat: ' + e.message + '</p>';
    }
  }
  els.btnPickTemplate.addEventListener('click', toggleTemplateList);
  els.btnChangeTpl.addEventListener('click', () => {
    if (els.tplList.hidden) {
      els.tplList.hidden = false;
      if (!els.tplList.dataset.loaded) toggleTemplateList();
    } else {
      els.tplList.hidden = true;
    }
  });
  // tombol "Ganti Template" di langkah 1 hanya tampil bila sudah ada template terpilih
  const observer = new MutationObserver(() => {
    els.btnPickTemplate.textContent = state.template ? 'Ganti Template' : 'Pilih Template';
  });
  observer.observe(els.tplName, { childList: true, characterData: true, subtree: true });

  // ---------- Kamera ----------
  async function startCamera() {
    if (state.busy) return;
    state.busy = true;
    try {
      const cons = { video: { facingMode: state.deviceIdx ? 'environment' : 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };
      state.stream = await navigator.mediaDevices.getUserMedia(cons);
      video.srcObject = state.stream;
      await video.play();
      els.cameraView.classList.add('live');
      els.cameraHint.textContent = '';
      els.btnStartCam.hidden = true;
      els.btnShoot.hidden = false;
      els.btnStopCam.hidden = false;
      await listDevices();
      if (state.devices.length > 1) els.btnSwitchCam.hidden = false;
    } catch (e) {
      els.cameraHint.textContent = 'Kamera tidak dapat diakses: ' + e.message + '. Gunakan unggah foto.';
      toast('Izin kamera ditolak atau kamera tidak tersedia.', 'err');
    } finally { state.busy = false; }
  }

  async function listDevices() {
    try {
      const devs = await navigator.mediaDevices.enumerateDevices();
      state.devices = devs.filter((d) => d.kind === 'videoinput');
      if (state.devices.length > 1) {
        els.camSelect.hidden = false;
        els.camSelect.innerHTML = '';
        state.devices.forEach((d, i) => {
          const o = document.createElement('option');
          o.value = i;
          o.textContent = d.label || ('Kamera ' + (i + 1));
          els.camSelect.appendChild(o);
        });
        els.camSelect.value = state.deviceIdx;
      }
    } catch (e) { /* abaikan */ }
  }

  function stopCamera() {
    if (state.stream) { state.stream.getTracks().forEach((t) => t.stop()); state.stream = null; }
    els.cameraView.classList.remove('live');
    els.btnStartCam.hidden = false;
    els.btnShoot.hidden = true;
    els.btnStopCam.hidden = true;
    els.btnSwitchCam.hidden = true;
    els.camSelect.hidden = true;
    els.cameraHint.textContent = 'Kamera belum aktif';
  }

  els.btnMirror.addEventListener('click', () => {
    state.mirror = !state.mirror;
    els.btnMirror.textContent = 'Mirror: ' + (state.mirror ? 'ON' : 'OFF');
    els.btnMirror.setAttribute('aria-pressed', String(state.mirror));
    els.cameraView.classList.toggle('mirrored-off', !state.mirror);
    toast(state.mirror ? 'Mode cermin aktif.' : 'Mode cermin mati.');
  });

  els.btnStartCam.addEventListener('click', startCamera);
  els.btnStopCam.addEventListener('click', stopCamera);
  els.btnSwitchCam.addEventListener('click', () => {
    stopCamera();
    state.deviceIdx = (state.deviceIdx + 1) % Math.max(1, state.devices.length);
    startCamera();
  });
  els.camSelect.addEventListener('change', () => {
    stopCamera();
    state.deviceIdx = parseInt(els.camSelect.value, 10) || 0;
    startCamera();
  });

  // ---------- Countdown + ambil foto ----------
  function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

  async function captureOne() {
    const n = parseInt(els.countdown.value, 10) || 3;
    els.countdownOverlay.hidden = false;
    for (let i = n; i > 0; i--) {
      els.countdownNum.textContent = i;
      els.countdownNum.style.animation = 'none';
      void els.countdownNum.offsetWidth;
      els.countdownNum.style.animation = '';
      await sleep(1000);
    }
    els.countdownOverlay.hidden = true;
    // flash
    els.flash.classList.add('on');
    setTimeout(() => els.flash.classList.remove('on'), 480);
    // gambar frame video ke canvas
    const c = document.createElement('canvas');
    c.width = video.videoWidth || 1280;
    c.height = video.videoHeight || 720;
    const ctx = c.getContext('2d');
    // mirror opsional (tombol Mirror)
    if (state.mirror) { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(video, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.92);
  }

  els.btnShoot.addEventListener('click', async () => {
    if (els.btnShoot.disabled) return;
    const total = state.template ? state.template.slots.length : 0;
    if (!total) { toast('Pilih template dulu ya.', 'err'); return; }
    els.btnShoot.disabled = true;
    els.btnShoot.textContent = 'Sesi berjalan...';
    try {
      for (let i = 0; i < total; i++) {
        els.shotsProgress.textContent = '(' + (state.shots.length + 1) + '/' + total + ')';
        const dataUrl = await captureOne();
        addShot(dataUrl);
        await sleep(500);
      }
      toast('Semua foto berhasil diambil!');
    } catch (e) {
      toast('Gagal mengambil foto: ' + e.message, 'err');
    } finally {
      els.btnShoot.disabled = false;
      els.btnShoot.textContent = 'Mulai Sesi Foto';
      els.shotsProgress.textContent = '';
      refreshShotsUi();
    }
  });

  // ---------- Upload ----------
  els.fileInput.addEventListener('change', () => {
    const files = Array.from(els.fileInput.files || []);
    if (!files.length) return;
    let pending = files.length;
    files.forEach((f) => {
      const rd = new FileReader();
      rd.onload = () => { addShot(rd.result); if (--pending === 0) refreshShotsUi(); };
      rd.onerror = () => { if (--pending === 0) refreshShotsUi(); };
      rd.readAsDataURL(f);
    });
    els.fileInput.value = '';
    toast(files.length + ' foto ditambahkan.');
  });

  // ---------- Shots ----------
  function addShot(dataUrl) {
    const img = new Image();
    img.src = dataUrl;
    state.shots.push({
      img, dataUrl, filter: 'none',
      offsetX: 0, offsetY: 0, zoom: 100, flipped: false,
    });
    img.onload = () => { if (!els.stepCompose.hidden) buildCompose(); };
    refreshShotsUi();
  }

  function refreshShotsUi() {
    els.shotsGrid.innerHTML = '';
    if (!state.shots.length) {
      els.shotsGrid.appendChild(els.shotsEmpty);
      els.btnToCompose.hidden = true;
      els.btnResetShots.hidden = true;
      return;
    }
    state.shots.forEach((s, i) => {
      const d = document.createElement('div');
      d.className = 'shot-item';
      const im = document.createElement('img');
      im.src = s.dataUrl;
      im.alt = 'Foto ' + (i + 1);
      const idx = document.createElement('span');
      idx.className = 'shot-idx';
      idx.textContent = i + 1;
      const del = document.createElement('button');
      del.className = 'shot-del';
      del.textContent = '×';
      del.title = 'Hapus foto ini';
      del.addEventListener('click', () => {
        state.shots.splice(i, 1);
        refreshShotsUi();
        if (!els.stepCompose.hidden) buildCompose();
      });
      d.append(im, idx, del);
      els.shotsGrid.appendChild(d);
    });
    els.btnToCompose.hidden = false;
    els.btnResetShots.hidden = false;
  }

  els.btnResetShots.addEventListener('click', () => {
    state.shots = [];
    refreshShotsUi();
    showStep('stepCapture');
  });
  els.btnToCompose.addEventListener('click', () => {
    showStep('stepCompose');
    buildCompose();
  });
  els.btnBackShots.addEventListener('click', () => showStep('stepCapture'));

  // ---------- Compose: slot + drag/zoom ----------
  function buildStripSlots() {
    const t = state.template;
    if (!t) return;
    els.stripFrame.style.setProperty('--ar', t.canvas_w + '/' + t.canvas_h);
    const u = t.frame_path ? 'public/media.php?path=' + encodeURIComponent(t.frame_path) : null;
    els.stripFrame.style.backgroundImage = u ? "url('" + u + "')" : 'none';
    els.stripSlots.innerHTML = '';
    t.slots.forEach((s, i) => {
      const d = document.createElement('div');
      d.className = 'strip-slot';
      d.style.left = (s.x * 100) + '%';
      d.style.top = (s.y * 100) + '%';
      d.style.width = (s.w * 100) + '%';
      d.style.height = (s.h * 100) + '%';
      d.style.borderRadius = ((s.r || 0) * Math.min(t.canvas_w, t.canvas_h)) + 'px';
      d.dataset.idx = i;
      els.stripSlots.appendChild(d);
    });
  }

  function buildCompose() {
    const t = state.template;
    if (!t) { toast('Pilih template dulu ya!', 'err'); showStep('stepTemplate'); return; }
    buildStripSlots();
    renderSlotList();
    selectSlot(Math.min(state.activeSlot, Math.max(0, state.shots.length - 1)));
  }

  function renderSlotList() {
    const t = state.template;
    els.slotList.innerHTML = '';
    t.slots.forEach((s, i) => {
      const shot = state.shots[i];
      const row = document.createElement('div');
      row.className = 'slot-row' + (i === state.activeSlot ? ' sel' : '');
      row.innerHTML =
        '<div class="sr-thumb">' + (shot ? '<img src="' + shot.dataUrl + '" alt="">' : '') + '</div>' +
        '<b>Slot ' + (i + 1) + '</b>' +
        '<span class="sr-status' + (shot ? '' : ' empty') + '">' + (shot ? 'Terisi' : 'Kosong') + '</span>';
      row.addEventListener('click', () => selectSlot(i));
      els.slotList.appendChild(row);
    });
  }

  function selectSlot(i) {
    state.activeSlot = i;
    els.stripSlots.querySelectorAll('.strip-slot').forEach((el, k) => {
      el.classList.toggle('sel', k === i);
    });
    els.slotList.querySelectorAll('.slot-row').forEach((el, k) => {
      el.classList.toggle('sel', k === i);
    });
    const shot = state.shots[i];
    els.zoomRow.hidden = !shot;
    if (shot) els.zoomRange.value = shot.zoom;
    applyShotsToSlots();
  }

  function applyShotsToSlots() {
    const t = state.template;
    t.slots.forEach((s, i) => {
      const slotEl = els.stripSlots.children[i];
      if (!slotEl) return;
      slotEl.innerHTML = '';
      const shot = state.shots[i];
      if (!shot) return;
      if (!shot.img.complete) {
        shot.img.addEventListener('load', () => applyShotsToSlots(), { once: true });
        return;
      }
      const im = document.createElement('img');
      im.src = shot.dataUrl;
      im.draggable = false;
      im.style.filter = FILTER_CSS[shot.filter] || 'none';
      const z = (shot.zoom / 100) * coverScale(shot.img, s, t);
      im.style.width = (z * 100) + '%';
      im.style.height = 'auto';
      if (im.style.height === 'auto') {
        // tinggi mengikuti rasio asli; pastikan menutupi slot
        const ar = shot.img.naturalWidth / shot.img.naturalHeight;
        const slotAr = (s.w * t.canvas_w) / (s.h * t.canvas_h);
        if (ar > slotAr) { im.style.height = (z * 100) + '%'; im.style.width = 'auto'; }
      }
      im.style.left = 'calc(50% + ' + shot.offsetX + 'px)';
      im.style.top = 'calc(50% + ' + shot.offsetY + 'px)';
      im.style.transform = 'translate(-50%,-50%)' + (shot.flipped ? ' scaleX(-1)' : '');
      slotEl.appendChild(im);
      attachDrag(im, slotEl, i);
    });
  }

  function coverScale(img, s, t) {
    // skala agar img menutupi slot (seperti object-fit: cover)
    const ar = img.naturalWidth / img.naturalHeight;
    const slotAr = (s.w * t.canvas_w) / (s.h * t.canvas_h);
    return ar > slotAr ? slotAr / ar : ar / slotAr * (slotAr / ar) * (ar > slotAr ? 1 : slotAr / ar) || 1;
  }

  function attachDrag(im, slotEl, idx) {
    let drag = null;
    const start = (cx, cy) => {
      drag = { cx, cy, ox: state.shots[idx].offsetX, oy: state.shots[idx].offsetY };
      slotEl.setPointerCapture && slotEl.setPointerCapture(1);
    };
    const move = (cx, cy) => {
      if (!drag) return;
      state.shots[idx].offsetX = drag.ox + (cx - drag.cx);
      state.shots[idx].offsetY = drag.oy + (cy - drag.cy);
      applyShotsToSlots();
    };
    im.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      selectSlot(idx);
      start(e.clientX, e.clientY);
      const mv = (ev) => move(ev.clientX, ev.clientY);
      const up = () => {
        drag = null;
        window.removeEventListener('pointermove', mv);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', mv);
      window.addEventListener('pointerup', up);
    });
  }

  els.zoomRange.addEventListener('input', () => {
    const shot = state.shots[state.activeSlot];
    if (!shot) return;
    shot.zoom = parseInt(els.zoomRange.value, 10);
    applyShotsToSlots();
  });

  els.filterSelect.addEventListener('change', () => {
    const f = els.filterSelect.value;
    state.shots.forEach((s) => { s.filter = f; });
    applyShotsToSlots();
    toast('Filter diterapkan ke semua foto.');
  });

  // ---------- Generate & unduh ----------
  function generateStrip() {
    const t = state.template;
    const c = els.resultCanvas;
    c.width = t.canvas_w;
    c.height = t.canvas_h;
    const ctx = c.getContext('2d');
    // latar putih bila frame PNG transparan
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);

    const frame = new Image();
    const finish = () => {
      // foto dulu (di bawah frame)
      t.slots.forEach((s, i) => {
        const shot = state.shots[i];
        if (!shot) return;
        const sx = s.x * c.width, sy = s.y * c.height;
        const sw = s.w * c.width, sh = s.h * c.height;
        ctx.save();
        // clip rounded
        const r = (s.r || 0) * Math.min(c.width, c.height);
        ctx.beginPath();
        ctx.roundRect(sx, sy, sw, sh, r);
        ctx.clip();
        // gambar foto cover + offset + zoom
        const img = shot.img;
        const ar = img.naturalWidth / img.naturalHeight;
        const slotAr = sw / sh;
        let dw, dh;
        if (ar > slotAr) { dh = sh * (shot.zoom / 100); dw = dh * ar; }
        else { dw = sw * (shot.zoom / 100); dh = dw / ar; }
        let dx = sx + (sw - dw) / 2 + shot.offsetX * (c.width / els.stripFrame.clientWidth);
        let dy = sy + (sh - dh) / 2 + shot.offsetY * (c.width / els.stripFrame.clientWidth);
        ctx.filter = FILTER_CSS[shot.filter] || 'none';
        if (shot.flipped) { ctx.translate(dx + dw / 2, 0); ctx.scale(-1, 1); ctx.translate(-(dx + dw / 2), 0); }
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
      });
      // frame di atas
      if (frame.complete && frame.naturalWidth) {
        ctx.filter = 'none';
        ctx.drawImage(frame, 0, 0, c.width, c.height);
      }
      showStep('stepResult');
    };
    if (t.frame_path) {
      frame.onload = finish;
      frame.onerror = finish;
      frame.src = 'public/media.php?path=' + encodeURIComponent(t.frame_path);
    } else {
      finish();
    }
  }

  els.btnGenerate.addEventListener('click', () => {
    if (!state.template) { toast('Pilih template dulu ya!', 'err'); return; }
    if (!state.shots.length) { toast('Belum ada foto. Ambil atau unggah dulu.', 'err'); return; }
    generateStrip();
    // catat pemakaian template (statistik)
    api('api/stats.php?action=track', {
      method: 'POST',
      body: JSON.stringify({ template_id: state.template.id }),
    }).catch(() => {});
  });

  els.btnEditAgain.addEventListener('click', () => showStep('stepCompose'));

  els.btnNewSession.addEventListener('click', () => {
    state.shots = [];
    refreshShotsUi();
    showStep('stepCapture');
    toast('Sesi baru dimulai. Semangat!');
  });

  els.btnDownload.addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'restrip-' + Date.now() + '.png';
    a.href = els.resultCanvas.toDataURL('image/png');
    a.click();
    toast('Photostrip diunduh!');
  });

  els.btnShare.addEventListener('click', async () => {
    try {
      const blob = await new Promise((r) => els.resultCanvas.toBlob(r, 'image/png'));
      const file = new File([blob], 'restrip.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Photostrip Restrip' });
      } else {
        toast('Perangkat tidak mendukung share. Gunakan tombol Unduh.', 'err');
      }
    } catch (e) {
      if (e.name !== 'AbortError') toast('Gagal membagikan: ' + e.message, 'err');
    }
  });

  // ---------- Init ----------
  (async function init() {
    refreshShotsUi();
    const pre = window.PRESELECT_TEMPLATE;
    if (pre) {
      try { await loadTemplate(pre); } catch (e) { toast(e.message, 'err'); }
    }
  })();
})();
