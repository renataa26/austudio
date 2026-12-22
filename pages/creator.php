<?php
// Login / registrasi creator.
declare(strict_types=1);
require_once __DIR__ . '/../includes/ui.php';
require_once __DIR__ . '/../api/config.php';

// Sudah login? Langsung ke dashboard.
if (current_creator()) { header('Location: index.php?page=dashboard'); exit; }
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
<body class="page-creator">
<?php bubble_field(); ?>
<?php site_header('creator'); ?>

<main class="main container">
  <section class="page-head">
    <span class="chip"><span class="chip-dot"></span> Area Creator</span>
    <h1>Buat template, <span class="grad-text">bagikan ke semua</span></h1>
    <p>Daftar sebagai creator untuk membuat frame photostrip dan mengelolanya di dashboard.</p>
  </section>

  <div class="form-card glass-card">
    <div class="form-tabs">
      <button id="tabLogin" class="active">Masuk</button>
      <button id="tabRegister">Daftar</button>
    </div>

    <form id="loginForm">
      <div class="form-error" id="loginError"></div>
      <div class="field">
        <label for="loginName">Username atau Email</label>
        <input id="loginName" type="text" required autocomplete="username" placeholder="mis. rena">
      </div>
      <div class="field">
        <label for="loginPass">Password</label>
        <input id="loginPass" type="password" required autocomplete="current-password" placeholder="********">
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%">Masuk</button>
      <p class="form-note">Belum punya akun? <a href="#" id="goRegister">Daftar di sini</a></p>
    </form>

    <form id="registerForm" hidden>
      <div class="form-error" id="regError"></div>
      <div class="field">
        <label for="regUser">Username</label>
        <input id="regUser" type="text" required autocomplete="username" placeholder="huruf, angka, titik, underscore">
      </div>
      <div class="field">
        <label for="regDisplay">Nama Tampilan</label>
        <input id="regDisplay" type="text" required placeholder="mis. Rena Pastel">
      </div>
      <div class="field">
        <label for="regEmail">Email</label>
        <input id="regEmail" type="email" required autocomplete="email" placeholder="nama@email.com">
      </div>
      <div class="field">
        <label for="regPass">Password</label>
        <input id="regPass" type="password" required autocomplete="new-password" placeholder="minimal 8 karakter">
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%">Daftar</button>
      <p class="form-note">Sudah punya akun? <a href="#" id="goLogin">Masuk di sini</a></p>
    </form>
  </div>
</main>

<?php site_footer(); ?>
<script src="public/assets/js/app.js"></script>
<script>
(function () {
  'use strict';
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  function showTab(which) {
    const login = which === 'login';
    loginForm.hidden = !login;
    registerForm.hidden = login;
    tabLogin.classList.toggle('active', login);
    tabRegister.classList.toggle('active', !login);
  }
  tabLogin.addEventListener('click', () => showTab('login'));
  tabRegister.addEventListener('click', () => showTab('register'));
  document.getElementById('goRegister').addEventListener('click', (e) => { e.preventDefault(); showTab('register'); });
  document.getElementById('goLogin').addEventListener('click', (e) => { e.preventDefault(); showTab('login'); });

  function err(id, msg) {
    const el = document.getElementById(id);
    el.textContent = msg;
    el.classList.toggle('show', !!msg);
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    err('loginError', '');
    try {
      await api('api/auth.php?action=login', {
        method: 'POST',
        body: JSON.stringify({
          login: document.getElementById('loginName').value,
          password: document.getElementById('loginPass').value,
        }),
      });
      location.href = 'index.php?page=dashboard';
    } catch (ex) { err('loginError', ex.message); }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    err('regError', '');
    try {
      await api('api/auth.php?action=register', {
        method: 'POST',
        body: JSON.stringify({
          username: document.getElementById('regUser').value,
          display_name: document.getElementById('regDisplay').value,
          email: document.getElementById('regEmail').value,
          password: document.getElementById('regPass').value,
        }),
      });
      location.href = 'index.php?page=dashboard';
    } catch (ex) { err('regError', ex.message); }
  });
})();
</script>
</body>
</html>
