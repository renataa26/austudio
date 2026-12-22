<?php
// Landing page: hero, cara kerja, template trending/terbaru, creator populer, FAQ.
declare(strict_types=1);
require_once __DIR__ . '/../includes/ui.php';
require_once __DIR__ . '/../api/config.php';

// Ambil template publik + statistik global secara live dari DB.
try {
    $tpl = db()->query(
        'SELECT t.*, c.display_name AS creator_name, c.avatar_color
         FROM templates t JOIN creators c ON c.id = t.creator_id
         WHERE t.status = "public" ORDER BY t.use_count DESC, t.id DESC LIMIT 200'
    )->fetchAll();
} catch (Throwable $e) {
    $tpl = [];
}
$trending = array_slice($tpl, 0, 4);
$latest = array_slice(array_reverse($tpl), 0, 4);
$stats = [];
try {
    $stats = [
        'templates' => (int)db()->query('SELECT COUNT(*) FROM templates WHERE status="public"')->fetchColumn(),
        'creators' => (int)db()->query('SELECT COUNT(*) FROM creators')->fetchColumn(),
        'uses' => (int)db()->query('SELECT COALESCE(SUM(use_count),0) FROM templates')->fetchColumn(),
    ];
} catch (Throwable $e) { $stats = ['templates' => 0, 'creators' => 0, 'uses' => 0]; }
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="Restrip — photobooth digital dengan template pastel, glassmorphism, dan hasil photostrip unduhan PNG.">
<title><?= $meta['title'] ?></title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="public/assets/css/styles.css">
</head>
<body class="page-home">
<?php bubble_field(); ?>
<?php site_header('home'); ?>

<main class="main">
  <!-- ================= HERO ================= -->
  <section class="hero" id="top">
    <div class="hero-bg"></div>
    <div class="container hero-grid">
      <div class="hero-copy">
        <span class="chip"><span class="chip-dot"></span> Photobooth digital, semua gratis</span>
        <h1 class="hero-title">Capture Your <span class="grad-text">Sweet</span> Moments</h1>
        <p class="hero-sub">Pilih frame pastel favorit, pose di depan kamera, dan dapatkan photostrip estetik yang siap diunduh dalam hitungan detik. Tanpa login, tanpa repot.</p>
        <div class="hero-cta">
          <a class="btn btn-primary btn-lg" href="index.php?page=booth">Mulai Foto<span class="arrow">→</span></a>
          <a class="btn btn-ghost btn-lg" href="index.php?page=gallery">Jelajahi Template</a>
        </div>
        <div class="hero-stats">
          <div class="hstat"><b><?= number_format($stats['templates']) ?></b><span>Template</span></div>
          <div class="hstat"><b><?= number_format($stats['uses']) ?></b><span>Photostrip</span></div>
          <div class="hstat"><b><?= number_format($stats['creators']) ?></b><span>Creator</span></div>
        </div>
      </div>
      <div class="hero-visual">
        <div class="strip-card">
          <div class="strip-img strip-1"></div>
          <div class="strip-img strip-2"></div>
          <div class="strip-img strip-3"></div>
          <div class="strip-stamp">Restrip</div>
        </div>
        <div class="float-badge badge-cam">Siap berpose?</div>
        <div class="float-badge badge-heart">Frame pastel</div>
        <div class="sparkle s1"></div>
        <div class="sparkle s2"></div>
        <div class="sparkle s3"></div>
      </div>
    </div>
  </section>

  <!-- ================= CARA KERJA ================= -->
  <section class="section" id="cara-kerja">
    <div class="container">
      <div class="sec-head">
        <span class="sec-tag">Cara Kerja</span>
        <h2>Tiga langkah, <span class="grad-text">langsung jadi</span></h2>
        <p>Dari membuka halaman sampai mengunduh hanya butuh kurang dari satu menit.</p>
      </div>
      <div class="steps">
        <div class="step-card">
          <div class="step-num">01</div>
          <div class="step-icon"></div>
          <h3>Pilih Template</h3>
          <p>Jelajahi katalog frame pastel, lihat preview besar, lalu pilih yang paling cocok dengan momenmu.</p>
        </div>
        <div class="step-card">
          <div class="step-num">02</div>
          <div class="step-icon"></div>
          <h3>Ambil Foto</h3>
          <p>Gunakan webcam atau unggah dari galeri. Atur countdown dan jumlah foto, retake kalau kurang pas.</p>
        </div>
        <div class="step-card">
          <div class="step-num">03</div>
          <div class="step-icon"></div>
          <h3>Unduh Hasil</h3>
          <p>Filter foto sesuai selera, lihat hasil photostrip, lalu unduh PNG berkualitas tinggi atau bagikan.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- ================= TRENDING ================= -->
  <section class="section section-alt" id="trending">
    <div class="container">
      <div class="sec-head">
        <span class="sec-tag">Trending</span>
        <h2>Template <span class="grad-text">paling laris</span></h2>
      </div>
      <div class="cards" id="trendingCards">
        <?php foreach ($trending as $t):
            $thumb = media_url($t['thumb_path'] ?: $t['frame_path']);
            $slots = json_decode($t['slots_json'], true) ?: [];
            $n = count($slots); ?>
        <a class="tpl-card" href="index.php?page=template&id=<?= (int)$t['id'] ?>">
          <div class="tpl-thumb" style="<?= $thumb ? "background-image:url('$thumb')" : "background:#f6dfe9" ?>">
            <span class="tpl-shots"><?= $n ?> foto</span>
          </div>
          <div class="tpl-info">
            <h3><?= htmlspecialchars($t['name']) ?></h3>
            <p class="tpl-meta">
              <span class="tpl-cat"><?= htmlspecialchars($t['category']) ?></span>
              <span class="tpl-uses"><?= (int)$t['use_count'] ?>× dipakai</span>
            </p>
          </div>
        </a>
        <?php endforeach; ?>
        <?php if (!$trending): ?><p class="empty-note">Belum ada template publik. Jadilah creator pertama!</p><?php endif; ?>
      </div>
    </div>
  </section>

  <!-- ================= TERBARU ================= -->
  <section class="section" id="terbaru">
    <div class="container">
      <div class="sec-head">
        <span class="sec-tag">Terbaru</span>
        <h2>Baru <span class="grad-text">dari creator</span></h2>
      </div>
      <div class="cards">
        <?php foreach ($latest as $t):
            $thumb = media_url($t['thumb_path'] ?: $t['frame_path']);
            $slots = json_decode($t['slots_json'], true) ?: []; ?>
        <a class="tpl-card" href="index.php?page=template&id=<?= (int)$t['id'] ?>">
          <div class="tpl-thumb" style="<?= $thumb ? "background-image:url('$thumb')" : "background:#e6f0f7" ?>">
            <span class="tpl-shots"><?= count($slots) ?> foto</span>
          </div>
          <div class="tpl-info">
            <h3><?= htmlspecialchars($t['name']) ?></h3>
            <p class="tpl-meta"><span class="tpl-cat"><?= htmlspecialchars($t['category']) ?></span><span class="tpl-uses"><?= htmlspecialchars($t['creator_name']) ?></span></p>
          </div>
        </a>
        <?php endforeach; ?>
      </div>
      <div class="sec-action"><a class="btn btn-primary" href="index.php?page=gallery">Lihat Semua Template</a></div>
    </div>
  </section>

  <!-- ================= CREATOR POPULER ================= -->
  <section class="section section-alt" id="creator-populer">
    <div class="container">
      <div class="sec-head">
        <span class="sec-tag">Creator Populer</span>
        <h2>Di balik <span class="grad-text">template cantik</span></h2>
      </div>
      <div class="cards" id="creatorCards">
        <?php
        try {
            $crs = db()->query(
                'SELECT c.*, COUNT(t.id) AS tpl_count, COALESCE(SUM(t.use_count),0) AS uses
                 FROM creators c LEFT JOIN templates t ON t.creator_id = c.id AND t.status = "public"
                 GROUP BY c.id ORDER BY uses DESC, c.id ASC LIMIT 4'
            )->fetchAll();
        } catch (Throwable $e) { $crs = []; }
        foreach ($crs as $cr): ?>
        <div class="creator-card">
          <div class="creator-avatar" style="background:<?= htmlspecialchars($cr['avatar_color'] ?: '#F8C8DC') ?>"><?= strtoupper(mb_substr($cr['display_name'], 0, 1)) ?></div>
          <h3><?= htmlspecialchars($cr['display_name']) ?></h3>
          <p><?= htmlspecialchars($cr['bio'] ?: 'Pembuat template pastel.') ?></p>
          <div class="creator-meta"><span><?= (int)$cr['tpl_count'] ?> template</span><span class="dot">•</span><span><?= (int)$cr['uses'] ?>× dipakai</span></div>
        </div>
        <?php endforeach; ?>
      </div>
      <div class="sec-action"><a class="btn btn-ghost" href="index.php?page=creator">Jadi Creator</a></div>
    </div>
  </section>

  <!-- ================= FAQ ================= -->
  <section class="section" id="faq">
    <div class="container">
      <div class="sec-head">
        <span class="sec-tag">FAQ</span>
        <h2>Sering <span class="grad-text">ditanyakan</span></h2>
      </div>
      <div class="faq" id="faqList">
        <?php
        $faqs = [
            ['Apakah saya perlu login untuk memakai photobooth?', 'Tidak. Semua pengunjung bisa langsung memilih template, mengambil foto, dan mengunduh hasil tanpa akun.'],
            ['Apakah foto saya disimpan?', 'Foto diproses sepenuhnya di browser Anda dan tidak disimpan di server. Photostrip hanya tersimpan di perangkat Anda saat diunduh.'],
            ['Bagaimana cara menjadi creator?', 'Klik Login Creator, daftar dengan username, email, dan password. Setelah masuk, buka dashboard lalu pilih Create Template.'],
            ['Bisakah saya membuat template dengan frame PNG sendiri?', 'Bisa. Editor template mendukung upload frame PNG transparan, mengatur ukuran canvas, menambah slot foto, serta drag dan resize slot secara visual.'],
            ['Apa perbedaan layout strip, grid, dan kolase?', 'Strip menyusun foto vertikal (seperti fotobooth klasik), grid menyusunnya rapi dalam baris dan kolom, sedangkan kolase bebas menyusun foto dengan posisi dan ukuran yang kamu atur.'],
            ['Apakah gratis?', 'Ya, semua fitur saat ini gratis, baik untuk pengunjung maupun creator.'],
        ];
        foreach ($faqs as $i => [$q, $a]): ?>
        <div class="faq-item">
          <button class="faq-q" aria-expanded="false"><?= htmlspecialchars($q) ?><span class="faq-chev">▾</span></button>
          <div class="faq-a"><p><?= htmlspecialchars($a) ?></p></div>
        </div>
        <?php endforeach; ?>
      </div>
    </div>
  </section>
</main>

<?php site_footer(); ?>
<script src="public/assets/js/app.js"></script>
</body>
</html>
