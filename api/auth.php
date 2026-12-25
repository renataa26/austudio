<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): never {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
session_name('au_studio_session');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $https,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

$action = $_GET['action'] ?? '';
if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'me') {
    respond(200, ['user' => $_SESSION['user'] ?? null]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    respond(405, ['error' => 'Metode tidak didukung.']);
}

$input = json_decode(file_get_contents('php://input') ?: '', true);
if (!is_array($input)) respond(400, ['error' => 'Permintaan tidak valid.']);
$action = $input['action'] ?? '';

if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    respond(200, ['ok' => true, 'user' => null]);
}
if (!in_array($action, ['register', 'login'], true)) respond(400, ['error' => 'Aksi tidak dikenal.']);

$email = strtolower(trim((string)($input['email'] ?? '')));
$password = (string)($input['password'] ?? '');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254) respond(422, ['error' => 'Masukkan alamat email yang valid.']);
if (strlen($password) < 8 || strlen($password) > 4096) respond(422, ['error' => 'Kata sandi minimal 8 karakter.']);
$name = trim((string)($input['name'] ?? ''));
if ($action === 'register' && ($name === '' || (function_exists('mb_strlen') ? mb_strlen($name) : strlen($name)) > 80)) respond(422, ['error' => 'Nama wajib diisi (maksimal 80 karakter).']);

try {
    $dataDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
    if (!is_dir($dataDir) && !mkdir($dataDir, 0770, true) && !is_dir($dataDir)) {
        throw new RuntimeException('Data directory unavailable');
    }
    $db = new PDO('sqlite:' . $dataDir . DIRECTORY_SEPARATOR . 'au-studio.sqlite', null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $db->exec('CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL COLLATE NOCASE UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )');

    if ($action === 'register') {
        $stmt = $db->prepare('INSERT INTO users (name, email, password_hash) VALUES (:name, :email, :hash)');
        try {
            $stmt->execute([':name' => $name, ':email' => $email, ':hash' => password_hash($password, PASSWORD_DEFAULT)]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000' || str_contains(strtolower($error->getMessage()), 'unique')) {
                respond(409, ['error' => 'Email ini sudah terdaftar. Silakan masuk.']);
            }
            throw $error;
        }
        $user = ['name' => $name, 'email' => $email];
        http_response_code(201);
    } else {
        $stmt = $db->prepare('SELECT name, email, password_hash FROM users WHERE email = :email LIMIT 1');
        $stmt->execute([':email' => $email]);
        $record = $stmt->fetch();
        if (!$record || !password_verify($password, $record['password_hash'])) {
            respond(401, ['error' => 'Email atau kata sandi salah.']);
        }
        if (password_needs_rehash($record['password_hash'], PASSWORD_DEFAULT)) {
            $update = $db->prepare('UPDATE users SET password_hash = :hash WHERE email = :email');
            $update->execute([':hash' => password_hash($password, PASSWORD_DEFAULT), ':email' => $email]);
        }
        $user = ['name' => $record['name'], 'email' => $record['email']];
    }

    session_regenerate_id(true);
    $_SESSION['user'] = $user;
    respond($action === 'register' ? 201 : 200, ['user' => $user]);
} catch (Throwable $error) {
    error_log('AU Studio auth backend error: ' . $error->getMessage());
    respond(500, ['error' => 'Backend akun belum siap. Periksa PHP PDO SQLite di XAMPP.']);
}
