<?php
// Editor template visual: upload frame PNG, atur slot drag/resize, save draft/publish.
declare(strict_types=1);
require_once __DIR__ . '/../includes/ui.php';
require_once __DIR__ . '/../api/config.php';

// Jika ?id= ada, muat template milik creator untuk diedit.
$editId = (int)($_GET['id'] ?? 0);
$edit = null;
if ($editId) {
    $c = current_creator();
    if (!$c) { header('Location: index.php?page=creator'); exit; }
    $st = db()->prepare('SELECT * FROM templates WHERE id = ? AND creator_id = ?');
    $st->execute([$editId, $c['id']]);
    $row = $st->fetch();
    if ($row) {
        $edit = [
            'id' => (int)$row['id'],
            'name' => $row['name'],
            'category' => $row['category'],
            'description' => $row['description'],
            'canvas_w' => (int)$row['canvas_w'],
            'canvas_h' => (int)$row['canvas_h'],
            'slots' => json_decode($row['slots_json'], true) ?: [],
            'frame_path' => $row['frame_path'],
            'status' => $row['status'],
        ];
    }
}
$cats = CATEGORIES;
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
<body class="page-editor">
<?php bubble_field(); ?>
<?php site_header('creator'); ?>

<main class="main container">
  <section class="page-head">
    <span class="chip"><span class="chip-dot"></span> Editor Template</span>
    <h1 id="edTitle">Buat template <span class="grad-text">baru</span></h1>
    <p>Upload frame PNG transparan, atur jumlah & posisi slot foto, lalu simpan atau publikasikan.</p>
  </section>

  <div class="editor-grid">
    <!-- ===== Panel kiri: kanvas ===== -->
    <div class="editor-stage glass-card">
      <div class="editor-stage-head">
        <h3>Kanvas</h3>
        <div class="editor-stage-tools">
          <button class="btn btn-ghost btn-sm" id="btnUndo" title="Undo (Ctrl+Z)">↩ Undo</button>
          <button class="btn btn-ghost btn-sm" id="btnRedo" title="Redo (Ctrl+Y)">↪ Redo</button>
          <button class="btn btn-ghost btn-sm" id="btnSample" title="Preview dengan foto contoh">Preview Foto</button>
        </div>
      </div>
      <div class="editor-canvas-wrap" id="canvasWrap">
        <div class="editor-canvas" id="edCanvas">
          <img id="edFrame" alt="Frame" hidden>
          <div id="edSlots"></div>
        </div>
      </div>
      <p class="compose-hint" id="edHint">Tarik slot untuk memindahkan, tarik sudut untuk resize. Klik slot untuk memilih.</p>
    </div>

    <!-- ===== Panel kanan: properti ===== -->
    <div class="editor-side">
      <div class="editor-card glass-card">
        <h3>Informasi template</h3>
        <div class="field">
          <label for="edName">Nama template</label>
          <input id="edName" type="text" placeholder="mis. Soft Pink Classic" value="">
        </div>
        <div class="field">
          <label for="edCategory">Kategori</label>
          <select id="edCategory">
            <?php foreach ($cats as $cat): ?>
            <option value="<?= htmlspecialchars($cat) ?>"><?= htmlspecialchars($cat) ?></option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="field">
          <label for="edDesc">Deskripsi</label>
          <textarea id="edDesc" rows="2" maxlength="300" placeholder="Deskripsi singkat template..."></textarea>
        </div>
        <div class="field">
          <label for="edLayout">Layout</label>
          <select id="edLayout">
            <option value="strip">Strip vertikal</option>
            <option value="grid">Grid</option>
            <option value="collage">Kolase</option>
          </select>
        </div>
      </div>

      <div class="editor-card glass-card">
        <h3>Ukuran canvas (px)</h3>
        <div class="canvas-size-row">
          <div class="field"><label for="edW">Lebar</label><input id="edW" type="number" min="100" max="4000" value="600"></div>
          <div class="field"><label for="edH">Tinggi</label><input id="edH" type="number" min="100" max="8000" value="1800"></div>
        </div>
        <div class="preset-row">
          <button class="btn btn-ghost btn-sm" data-pw="600" data-ph="1800">Strip 600×1800</button>
          <button class="btn btn-ghost btn-sm" data-pw="800" data-ph="800">Grid 800×800</button>
          <button class="btn btn-ghost btn-sm" data-pw="900" data-ph="1200">Kolase 900×1200</button>
        </div>
      </div>

      <div class="editor-card glass-card">
        <h3>Frame PNG</h3>
        <label class="upload-zone" id="uploadZone">
          <input type="file" id="frameFile" accept="image/png,image/jpeg,image/webp" hidden>
          <span id="uploadLabel">Klik untuk upload frame PNG transparan</span>
        </label>
      </div>

      <div class="editor-card glass-card">
        <h3>Slot foto <span id="slotCount" class="slot-count"></span></h3>
        <div class="slot-tools">
          <button class="btn btn-ghost btn-sm" id="btnAddSlot">+ Tambah Slot</button>
          <button class="btn btn-danger btn-sm" id="btnDelSlot">Hapus Slot Terpilih</button>
        </div>
        <div class="slot-props" id="slotProps" hidden>
          <div class="prop-row"><span>Posisi X</span><input type="range" id="propX" min="0" max="100" step="0.5"><b id="propXVal"></b></div>
          <div class="prop-row"><span>Posisi Y</span><input type="range" id="propY" min="0" max="100" step="0.5"><b id="propYVal"></b></div>
          <div class="prop-row"><span>Lebar</span><input type="range" id="propW" min="5" max="100" step="0.5"><b id="propWVal"></b></div>
          <div class="prop-row"><span>Tinggi</span><input type="range" id="propH" min="5" max="100" step="0.5"><b id="propHVal"></b></div>
          <div class="prop-row"><span>Sudut</span><input type="range" id="propR" min="0" max="30" step="1"><b id="propRVal"></b></div>
        </div>
      </div>

      <div class="editor-card glass-card">
        <h3>Simpan</h3>
        <div class="save-row">
          <button class="btn btn-ghost" id="btnSaveDraft">Simpan Draft</button>
          <button class="btn btn-primary" id="btnPublish">Publikasikan</button>
        </div>
        <p class="form-note" id="saveNote" hidden></p>
      </div>
    </div>
  </div>
</main>

<?php site_footer(); ?>
<script>window.EDIT_TEMPLATE = <?= $edit ? json_encode($edit, JSON_UNESCAPED_UNICODE) : 'null' ?>;</script>
<script src="public/assets/js/app.js"></script>
<script src="public/assets/js/editor.js"></script>
</body>
</html>
