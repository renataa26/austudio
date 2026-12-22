<?php
// Pelayan file frame/thumbnail dari data/ (path aman).
declare(strict_types=1);
require_once __DIR__ . '/../api/config.php';

$path = $_GET['path'] ?? '';
if (!preg_match('#^(frames)/[a-zA-Z0-9_]+\.(png|jpg|webp)$#', $path)) fail('Path tidak valid.', 404);
$file = DATA_DIR . '/' . $path;
if (!is_file($file)) fail('File tidak ditemukan.', 404);
$mime = str_ends_with($path, '.png') ? 'image/png' : (str_ends_with($path, '.webp') ? 'image/webp' : 'image/jpeg');
header('Content-Type: ' . $mime);
header('Cache-Control: public, max-age=86400');
header('Content-Length: ' . filesize($file));
readfile($file);
