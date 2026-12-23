<?php
// Dashboard creator: overview, my templates, analytics, profile.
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
<body class="page-dashboard">
<?php bubble_field(); ?>
<?php site_header('creator'); ?>

<main class="dash-wrap container">
  <aside class="dash-side glass-card">
    <div class="dash-creator" id="dashCreator">
      <div class="creator-avatar small" id="dashAvatar">?</div>
      <div><b id="dashName">Memuat...</b><span id="dashUsername"></span></div>
    </div>
    <nav class="dash-nav" id="dashNav">
      <button class="dash-link active" data-view="overview">Overview</button>
      <button class="dash-link" data-view="templates">My Templates</button>
      <button class="dash-link" data-view="analytics">Analytics</button>
      <button class="dash-link" data-view="profile">Profile</button>
      <a class="dash-link" href="index.php?page=editor">Create Template</a>
      <button class="dash-link" id="btnLogout">Logout</button>
    </nav>
  </aside>

  <section class="dash-main">
    <!-- ============ OVERVIEW ============ -->
    <div class="dash-view" id="view-overview">
      <div class="stat-cards">
        <div class="stat-card"><b id="stTotal">0</b><span>Total Template</span></div>
        <div class="stat-card"><b id="stPublic">0</b><span>Publik</span></div>
        <div class="stat-card"><b id="stDraft">0</b><span>Draft</span></div>
        <div class="stat-card"><b id="stUses">0</b><span>Total Dipakai</span></div>
      </div>
      <div class="dash-card glass-card">
        <h3>Pemakaian 14 hari terakhir</h3>
        <canvas id="ovChart" height="150"></canvas>
      </div>
      <div class="dash-card glass-card" id="ovTop">
        <h3>Template paling populer</h3>
        <div class="top-tpl" id="ovTopRow"></div>
      </div>
    </div>

    <!-- ============ MY TEMPLATES ============ -->
    <div class="dash-view" id="view-templates" hidden>
      <div class="dash-card glass-card">
        <div class="dash-card-head">
          <h3>Template saya</h3>
          <a class="btn btn-primary btn-sm" href="index.php?page=editor">+ Buat Baru</a>
        </div>
        <div class="my-tpl-list" id="myTplList"><div class="gallery-loading">Memuat...</div></div>
      </div>
    </div>

    <!-- ============ ANALYTICS ============ -->
    <div class="dash-view" id="view-analytics" hidden>
      <div class="dash-card glass-card">
        <h3>Statistik pemakaian 14 hari</h3>
        <canvas id="anDaily" height="160"></canvas>
      </div>
      <div class="dash-card glass-card">
        <h3>Statistik 8 minggu</h3>
        <canvas id="anWeekly" height="160"></canvas>
      </div>
      <div class="dash-card glass-card">
        <h3>Per template</h3>
        <div class="an-tpl-list" id="anTplList"></div>
      </div>
    </div>

    <!-- ============ PROFILE ============ -->
    <div class="dash-view" id="view-profile" hidden>
      <div class="dash-card glass-card">
        <h3>Profil creator</h3>
        <form id="profileForm">
          <div class="field">
            <label for="pfName">Nama tampilan</label>
            <input id="pfName" type="text" required>
          </div>
          <div class="field">
            <label for="pfBio">Bio</label>
            <textarea id="pfBio" rows="3" maxlength="500" placeholder="Ceritakan sedikit tentangmu..."></textarea>
          </div>
          <div class="field">
            <label for="pfColor">Warna avatar</label>
            <input id="pfColor" type="color" value="#F8C8DC" style="height:48px;padding:4px">
          </div>
          <div class="field">
            <label>Email (tidak bisa diubah)</label>
            <input id="pfEmail" type="email" disabled>
          </div>
          <button class="btn btn-primary" type="submit">Simpan Profil</button>
        </form>
      </div>
    </div>
  </section>
</main>

<?php site_footer(); ?>
<script src="public/assets/js/app.js"></script>
<script src="public/assets/js/dashboard.js"></script>
</body>
</html>
