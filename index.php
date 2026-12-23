<?php
// Pemuat halaman: semua rute lewat index.php?page=xxx.
declare(strict_types=1);

const PAGES = [
    'home'      => ['file' => 'home.php',      'title' => 'Restrip — Capture Your Sweet Moments'],
    'booth'     => ['file' => 'booth.php',     'title' => 'Photobooth — Restrip'],
    'gallery'   => ['file' => 'gallery.php',   'title' => 'Galeri Template — Restrip'],
    'template'  => ['file' => 'template.php',  'title' => 'Preview Template — Restrip'],
    'creator'   => ['file' => 'creator.php',   'title' => 'Creator — Restrip'],
    'dashboard' => ['file' => 'dashboard.php', 'title' => 'Dashboard Creator — Restrip'],
    'editor'    => ['file' => 'editor.php',    'title' => 'Editor Template — Restrip'],
    'fakeapp'   => ['file' => 'fakeapp.php',   'title' => 'Fake App Studio — Simulasi iOS'],
];

$page = $_GET['page'] ?? 'home';
if (!isset(PAGES[$page])) { http_response_code(404); $page = 'home'; }
$meta = PAGES[$page];
$pageFile = __DIR__ . '/pages/' . $meta['file'];
require __DIR__ . '/pages/' . $meta['file'];
