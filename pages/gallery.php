<?php
// Galeri template publik: search, filter kategori, sorting.
declare(strict_types=1);
require_once __DIR__ . '/../includes/ui.php';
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
<body class="page-gallery">
<?php bubble_field(); ?>
<?php site_header('gallery'); ?>

<main class="main container">
  <section class="page-head">
    <span class="chip"><span class="chip-dot"></span> Katalog Template</span>
    <h1>Pilih frame <span class="grad-text">favoritmu</span></h1>
    <p>Semua template di sini gratis dipakai. Klik template untuk melihat preview besar.</p>
  </section>

  <section class="filter-bar glass-card">
    <div class="filter-row">
      <div class="search-wrap">
        <span class="search-icon">⌕</span>
        <input type="search" id="q" placeholder="Cari nama template atau creator..." autocomplete="off">
      </div>
      <select id="sort" class="pill-select">
        <option value="new">Terbaru</option>
        <option value="popular">Terpopuler</option>
        <option value="oldest">Terlama</option>
      </select>
    </div>
    <div class="cat-chips" id="catChips">
      <button class="cat-chip active" data-cat="">Semua</button>
    </div>
  </section>

  <section class="gallery-grid" id="galleryGrid" aria-live="polite">
    <div class="gallery-loading">Memuat template...</div>
  </section>
  <p class="empty-note" id="galleryEmpty" hidden>Belum ada template yang cocok. Coba kata kunci lain.</p>
</main>

<!-- Preview besar saat template dipilih -->
<div class="modal" id="tplModal" hidden>
  <div class="modal-backdrop" data-close></div>
  <div class="modal-card glass-card">
    <button class="modal-close" data-close aria-label="Tutup">×</button>
    <div class="modal-body">
      <div class="modal-thumb" id="mThumb"></div>
      <div class="modal-info">
        <span class="tpl-cat" id="mCat"></span>
        <h2 id="mName"></h2>
        <p id="mDesc"></p>
        <div class="modal-meta">
          <div><span>Creator</span><b id="mCreator"></b></div>
          <div><span>Dipakai</span><b id="mUses"></b></div>
          <div><span>Jumlah foto</span><b id="mShots"></b></div>
          <div><span>Layout</span><b id="mLayout"></b></div>
        </div>
        <a class="btn btn-primary btn-lg" id="mUse" href="#">Gunakan Template<span class="arrow">→</span></a>
      </div>
    </div>
  </div>
</div>

<?php site_footer(); ?>
<script src="public/assets/js/app.js"></script>
<script src="public/assets/js/gallery.js"></script>
</body>
</html>
