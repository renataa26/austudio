<?php
// Photobooth: pilih template, kamera/upload, countdown, filter, unduh PNG.
declare(strict_types=1);
require_once __DIR__ . '/../includes/ui.php';
$preselect = (int)($_GET['template'] ?? 0);
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?= $meta['title'] ?></title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="public/assets/css/styles.css">
</head>
<body class="page-booth">
<?php bubble_field(); ?>
<?php site_header('booth'); ?>

<main class="main container">
  <section class="page-head">
    <span class="chip"><span class="chip-dot"></span> Photobooth</span>
    <h1>Ambil foto <span class="grad-text">sesuka hatimu</span></h1>
    <p>Pilih template, kamera atau upload, atur countdown, lalu unduh photostrip-mu.</p>
  </section>

  <!-- ============ LANGKAH 1: PILIH TEMPLATE ============ -->
  <section class="booth-step glass-card" id="stepTemplate">
    <div class="booth-step-head">
      <span class="step-pill">1</span>
      <h2>Template</h2>
      <button class="btn btn-ghost btn-sm" id="btnPickTemplate">Pilih Template</button>
    </div>
    <div class="booth-tpl-pick" id="tplPick">
      <div class="booth-tpl-current" id="tplCurrent">
        <div class="booth-tpl-thumb" id="tplThumb"></div>
        <div>
          <h3 id="tplName">Belum ada template</h3>
          <p id="tplMeta">Pilih dari galeri untuk mulai.</p>
        </div>
      </div>
      <div class="booth-tpl-list" id="tplList" hidden></div>
    </div>
  </section>

  <!-- ============ LANGKAH 2: SUMBER FOTO ============ -->
  <section class="booth-step glass-card" id="stepCapture">
    <div class="booth-step-head">
      <span class="step-pill">2</span>
      <h2>Ambil / Unggah Foto</h2>
      <div class="booth-step-tools">
        <button class="btn btn-ghost btn-sm" id="btnChangeTpl" hidden>Ganti Template</button>
        <span class="slot-count-label pill-select" id="shotCount" title="Jumlah foto sesuai slot template">- foto</span>
        <select id="countdown" class="pill-select" title="Timer foto">
          <option value="3" selected>Timer 3 dtk</option>
          <option value="5">Timer 5 dtk</option>
        </select>
        <button type="button" id="btnMirror" class="btn btn-ghost btn-sm" aria-pressed="true" title="Cermin kamera depan">Mirror: ON</button>
        <select id="camSelect" class="pill-select" hidden title="Kamera"></select>
      </div>
    </div>

    <div class="booth-capture-grid">
      <div class="camera-panel">
        <div class="camera-view" id="cameraView">
          <video id="video" autoplay playsinline muted></video>
          <div class="countdown-overlay" id="countdownOverlay" hidden><span id="countdownNum"></span></div>
          <div class="camera-hint" id="cameraHint">Kamera belum aktif</div>
          <div class="flash" id="flash"></div>
        </div>
        <div class="camera-actions">
          <button class="btn btn-primary" id="btnStartCam">Aktifkan Kamera</button>
          <button class="btn btn-primary" id="btnShoot" hidden>Mulai Sesi Foto</button>
          <button class="btn btn-ghost" id="btnStopCam" hidden>Matikan Kamera</button>
          <label class="btn btn-ghost">Unggah Foto<input type="file" id="fileInput" accept="image/*" multiple hidden></label>
          <button class="btn btn-ghost" id="btnSwitchCam" hidden>Ganti Kamera</button>
        </div>
      </div>

      <div class="shots-panel">
        <h3>Foto sesi ini <span id="shotsProgress" class="shots-progress"></span></h3>
        <div class="shots-grid" id="shotsGrid">
          <p class="shots-empty" id="shotsEmpty">Belum ada foto. Aktifkan kamera atau unggah foto.</p>
        </div>
        <div class="shots-actions">
          <button class="btn btn-primary" id="btnToCompose" hidden>Lanjut Atur Foto →</button>
          <button class="btn btn-ghost" id="btnResetShots" hidden>Ulangi Sesi</button>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ LANGKAH 3: ATUR & FILTER ============ -->
  <section class="booth-step glass-card" id="stepCompose" hidden>
    <div class="booth-step-head">
      <span class="step-pill">3</span>
      <h2>Atur Posisi & Filter</h2>
      <div class="booth-step-tools">
        <select id="filterSelect" class="pill-select">
          <option value="none">Tanpa filter</option>
          <option value="bw">Hitam Putih</option>
          <option value="warm">Hangat</option>
          <option value="cool">Sejuk</option>
          <option value="fade">Pudar</option>
          <option value="dreamy">Dreamy</option>
        </select>
      </div>
    </div>

    <div class="compose-grid">
      <div class="compose-stage">
        <div class="strip-canvas-wrap" id="stripWrap">
          <div class="strip-frame" id="stripFrame">
            <div class="strip-slots" id="stripSlots"></div>
          </div>
        </div>
        <p class="compose-hint">Geser foto di dalam slot untuk mengatur posisi. Gunakan slider untuk zoom.</p>
        <div class="zoom-row" id="zoomRow" hidden>
          <label>Zoom foto terpilih</label>
          <input type="range" id="zoomRange" min="100" max="260" value="100">
        </div>
      </div>

      <div class="compose-side">
        <h3>Slot foto</h3>
        <div class="slot-list" id="slotList"></div>
        <div class="compose-actions">
          <button class="btn btn-ghost" id="btnBackShots">← Kembali</button>
          <button class="btn btn-primary" id="btnGenerate">Buat Photostrip</button>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ LANGKAH 4: HASIL ============ -->
  <section class="booth-step glass-card" id="stepResult" hidden>
    <div class="booth-step-head">
      <span class="step-pill">4</span>
      <h2>Hasil Photostrip</h2>
    </div>
    <div class="result-grid">
      <div class="result-preview"><canvas id="resultCanvas"></canvas></div>
      <div class="result-side">
        <p class="result-note">Photostrip siap! Unduh sebagai PNG berkualitas tinggi, atau bagikan langsung.</p>
        <div class="hero-cta">
          <button class="btn btn-primary btn-lg" id="btnDownload">Unduh PNG</button>
          <button class="btn btn-ghost btn-lg" id="btnShare">Bagikan</button>
        </div>
        <div class="hero-cta">
          <button class="btn btn-ghost" id="btnEditAgain">← Edit Ulang</button>
          <button class="btn btn-primary" id="btnNewSession">Sesi Foto Baru</button>
        </div>
      </div>
    </div>
  </section>
</main>

<?php site_footer(); ?>
<script>window.PRESELECT_TEMPLATE = <?= $preselect ?: 'null' ?>;</script>
<script src="public/assets/js/app.js"></script>
<script src="public/assets/js/booth.js"></script>
</body>
</html>
