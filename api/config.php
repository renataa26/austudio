<?php
// Konfigurasi global Restrip — REST API JSON + session cookie.
declare(strict_types=1);

const DB_HOST = '127.0.0.1';
const DB_NAME = 'restrip_studio';
const DB_USER = 'root';
const DB_PASS = '';
const DATA_DIR = __DIR__ . '/../data';
const FRAMES_DIR = DATA_DIR . '/frames';
const MAX_UPLOAD = 15 * 1024 * 1024; // 15 MB
const CATEGORIES = [
    'Soft Pink', 'Lavender Dream', 'Cute Pastel', 'Vintage', 'Minimalist',
    'Birthday', 'Couple', 'Scrapbook', 'Floral', 'Graduation',
];

session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();
if (!is_dir(FRAMES_DIR)) { mkdir(FRAMES_DIR, 0777, true); }

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER, DB_PASS,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
             PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
             PDO::ATTR_EMULATE_PREPARES => false]
        );
    }
    return $pdo;
}

function json_out(mixed $data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $msg, int $code = 400): void { json_out(['ok' => false, 'error' => $msg], $code); }

function json_body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) return [];
    $j = json_decode($raw, true);
    return is_array($j) ? $j : [];
}

function current_creator(): ?array {
    if (empty($_SESSION['creator_id'])) return null;
    static $row = null;
    if ($row === null) {
        $st = db()->prepare('SELECT id, username, email, display_name, bio, avatar_color FROM creators WHERE id = ?');
        $st->execute([(int)$_SESSION['creator_id']]);
        $row = $st->fetch() ?: null;
    }
    return $row;
}

function require_creator(): array {
    $c = current_creator();
    if (!$c) fail('Harus login sebagai creator.', 401);
    return $c;
}

/** Simpan file base64-dataURL ke data/$subdir, kembalikan path relatif. */
function save_data_url(string $dataUrl, string $subdir, string $prefix): string {
    if (!preg_match('#^data:image/(png|jpeg|webp);base64,#', $dataUrl)) fail('Format gambar tidak didukung (PNG/JPG/WebP).');
    $ext = str_contains($dataUrl, 'image/png') ? 'png' : (str_contains($dataUrl, 'image/webp') ? 'webp' : 'jpg');
    $raw = base64_decode(substr($dataUrl, strpos($dataUrl, ',') + 1), true);
    if ($raw === false || strlen($raw) > MAX_UPLOAD) fail('Gambar terlalu besar (maks 15 MB).');
    $dir = DATA_DIR . '/' . $subdir;
    if (!is_dir($dir)) { mkdir($dir, 0777, true); }
    $name = $prefix . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
    if (file_put_contents($dir . '/' . $name, $raw) === false) fail('Gagal menyimpan gambar.');
    return $subdir . '/' . $name;
}

/** Validasi & normalisasi definisi slot foto (koordinat fraksional 0..1). */
function normalize_slots(mixed $slots): array {
    if (!is_array($slots)) fail('Slot foto tidak valid.');
    if (count($slots) < 1 || count($slots) > 12) fail('Jumlah slot harus 1 sampai 12.');
    $out = [];
    foreach ($slots as $i => $s) {
        if (!is_array($s)) fail("Slot #$i tidak valid.");
        $x = max(0.0, min(1.0, (float)($s['x'] ?? 0)));
        $y = max(0.0, min(1.0, (float)($s['y'] ?? 0)));
        $w = max(0.01, min(1.0, (float)($s['w'] ?? 0)));
        $h = max(0.01, min(1.0, (float)($s['h'] ?? 0)));
        if ($x + $w > 1.0 + 1e-6) { $x = max(0.0, 1.0 - $w); }
        if ($y + $h > 1.0 + 1e-6) { $y = max(0.0, 1.0 - $h); }
        $out[] = [
            'x' => round($x, 5), 'y' => round($y, 5),
            'w' => round($w, 5), 'h' => round($h, 5),
            'r' => isset($s['r']) ? max(0.0, min(0.5, (float)$s['r'])) : 0.0,
        ];
    }
    return $out;
}
