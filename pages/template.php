<?php
// Preview besar satu template + tombol Gunakan Template.
declare(strict_types=1);
require_once __DIR__ . '/../includes/ui.php';
require_once __DIR__ . '/../api/config.php';

$id = (int)($_GET['id'] ?? 0);
$tpl = null;
try {
    $st = db()->prepare(
        'SELECT t.*, c.display_name AS creator_name FROM templates t
         JOIN creators c ON c.id = t.creator_id WHERE t.id = ?'
    );
    $st->execute([$id]);
    $row = $st->fetch();
    $c = current_creator();
    if ($row && ($row['status'] === 'public' || ($c && (int)$c['id'] === (int)$row['creator_id']))) {
        $tpl = $row;
    }
} catch (Throwable $e) { $tpl = null; }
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
<body class="page-template">
<?php bubble_field(); ?>
<?php site_header('gallery'); ?>

<main class="main container">
<?php if (!$tpl): ?>
  <section class="page-head">
    <h1>Template <span class="grad-text">tidak ditemukan</span></h1>
    <p>Template mungkin sudah dihapus atau belum dipublikasikan.</p>
    <div class="sec-action"><a class="btn btn-primary" href="index.php?page=gallery">Kembali ke Galeri</a></div>
  </section>
<?php else:
    $frame = $tpl['frame_path'] ? media_url($tpl['frame_path']) : null;
    $slots = json_decode($tpl['slots_json'], true) ?: [];
?>
  <section class="page-head">
    <span class="chip"><span class="chip-dot"></span> <?= htmlspecialchars($tpl['category']) ?></span>
    <h1><?= htmlspecialchars($tpl['name']) ?></h1>
    <p>oleh <?= htmlspecialchars($tpl['creator_name']) ?> · <?= (int)$tpl['use_count'] ?>x dipakai</p>
  </section>

  <section class="tpl-preview glass-card">
    <div class="tpl-preview-frame" id="previewFrame"
         style="<?= $frame ? "background-image:url('$frame')" : "background:#f6dfe9" ?>">
      <?php foreach ($slots as $s): ?>
      <div class="preview-slot" style="left:<?= ((float)$s['x']*100) ?>%;top:<?= ((float)$s['y']*100) ?>%;width:<?= ((float)$s['w']*100) ?>%;height:<?= ((float)$s['h']*100) ?>%;border-radius:<?= ((float)($s['r'] ?? 0)*100) ?>%"></div>
      <?php endforeach; ?>
    </div>
    <div class="tpl-preview-info">
      <h2>Tentang template ini</h2>
      <p><?= htmlspecialchars($tpl['description'] ?: 'Frame pastel dengan ' . count($slots) . ' slot foto.') ?></p>
      <div class="modal-meta">
        <div><span>Jumlah foto</span><b><?= count($slots) ?> slot</b></div>
        <div><span>Layout</span><b><?= ['strip' => 'Strip vertikal', 'grid' => 'Grid', 'collage' => 'Kolase'][$tpl['layout']] ?? $tpl['layout'] ?></b></div>
        <div><span>Ukuran canvas</span><b><?= (int)$tpl['canvas_w'] ?> × <?= (int)$tpl['canvas_h'] ?> px</b></div>
        <div><span>Dipakai</span><b><?= (int)$tpl['use_count'] ?>x</b></div>
      </div>
      <div class="hero-cta">
        <a class="btn btn-primary btn-lg" href="index.php?page=booth&template=<?= (int)$tpl['id'] ?>">Gunakan Template<span class="arrow">→</span></a>
        <a class="btn btn-ghost btn-lg" href="index.php?page=gallery">Kembali</a>
      </div>
    </div>
  </section>
<?php endif; ?>
</main>

<?php site_footer(); ?>
<script src="public/assets/js/app.js"></script>
</body>
</html>
