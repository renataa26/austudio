<?php
// Auth creator: register, login, logout, profil.
declare(strict_types=1);
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'register': {
        $b = json_body();
        $username = trim((string)($b['username'] ?? ''));
        $email = trim((string)($b['email'] ?? ''));
        $password = (string)($b['password'] ?? '');
        $displayName = trim((string)($b['display_name'] ?? '')) ?: $username;

        if (!preg_match('/^[a-zA-Z0-9_.]{3,50}$/', $username)) fail('Username 3-50 karakter, hanya huruf, angka, titik, underscore.');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Email tidak valid.');
        if (strlen($password) < 8) fail('Password minimal 8 karakter.');
        if (mb_strlen($displayName) > 80) fail('Nama tampilan terlalu panjang.');

        $st = db()->prepare('SELECT id FROM creators WHERE username = ? OR email = ?');
        $st->execute([$username, $email]);
        if ($st->fetch()) fail('Username atau email sudah terdaftar.');

        $st = db()->prepare('INSERT INTO creators (username, email, password_hash, display_name) VALUES (?,?,?,?)');
        $st->execute([$username, $email, password_hash($password, PASSWORD_DEFAULT), $displayName]);
        $_SESSION['creator_id'] = (int)db()->lastInsertId();
        json_out(['ok' => true, 'creator' => current_creator()]);
    }

    case 'login': {
        $b = json_body();
        $login = trim((string)($b['login'] ?? ''));
        $password = (string)($b['password'] ?? '');
        if ($login === '' || $password === '') fail('Isi username/email dan password.');
        $st = db()->prepare('SELECT * FROM creators WHERE username = ? OR email = ? LIMIT 1');
        $st->execute([$login, $login]);
        $row = $st->fetch();
        if (!$row || !password_verify($password, $row['password_hash'])) fail('Username atau password salah.', 401);
        session_regenerate_id(true);
        $_SESSION['creator_id'] = (int)$row['id'];
        json_out(['ok' => true, 'creator' => current_creator()]);
    }

    case 'logout': {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
        }
        session_destroy();
        json_out(['ok' => true]);
    }

    case 'me': {
        json_out(['ok' => true, 'creator' => current_creator()]);
    }

    case 'profile': {
        $c = require_creator();
        if ($_SERVER['REQUEST_METHOD'] === 'GET') {
            json_out(['ok' => true, 'creator' => $c]);
        }
        $b = json_body();
        $displayName = trim((string)($b['display_name'] ?? $c['display_name']));
        $bio = trim((string)($b['bio'] ?? $c['bio']));
        $color = (string)($b['avatar_color'] ?? $c['avatar_color']);
        if (mb_strlen($displayName) < 2) fail('Nama tampilan minimal 2 karakter.');
        if (mb_strlen($bio) > 500) fail('Bio maksimal 500 karakter.');
        if (!preg_match('/^#[0-9a-fA-F]{6}$/', $color)) fail('Warna avatar tidak valid.');
        $st = db()->prepare('UPDATE creators SET display_name = ?, bio = ?, avatar_color = ? WHERE id = ?');
        $st->execute([$displayName, $bio, $color, $c['id']]);
        json_out(['ok' => true, 'creator' => current_creator()]);
    }

    default:
        fail('Aksi tidak dikenal.', 404);
}
