<?php
// Seed: buat frame PNG pastel transparan + template publik contoh.
// Jalankan: php seed/seed.php  (butuh ekstensi GD, tersedia di XAMPP)
declare(strict_types=1);
require_once __DIR__ . '/../api/config.php';

$gd = extension_loaded('gd');
echo $gd ? "GD OK\n" : "GD TIDAK ADA\n";
if (!$gd) exit(1);

$W = 600; $H = 1800;
$dir = DATA_DIR . '/frames';
if (!is_dir($dir)) mkdir($dir, 0777, true);

// ---- Fungsi gambarkan frame pastel ----
function make_frame(string $name, array $grad, array $accents): string {
    global $W, $H, $dir;
    $im = imagecreatetruecolor($W, $H);
    // warna latar
    $c1 = imagecolorallocate($im, ...$grad[0]);
    $c2 = imagecolorallocate($im, ...$grad[1]);
    // gradasi vertikal
    for ($y = 0; $y < $H; $y++) {
        $t = $y / ($H - 1);
        $r = (int)round($grad[0][0] + ($grad[1][0] - $grad[0][0]) * $t);
        $g = (int)round($grad[0][1] + ($grad[1][1] - $grad[0][1]) * $t);
        $b = (int)round($grad[0][2] + ($grad[1][2] - $grad[0][2]) * $t);
        imageline($im, 0, $y, $W, $y, imagecolorallocate($im, $r, $g, $b));
    }
    // bingkai putih melengkung
    $white = imagecolorallocatealpha($im, 255, 255, 255, 0);
    imagesetthickness($im, 18);
    imagerectangle($im, 20, 20, $W - 20, $H - 20, $white);
    // aksen: lingkaran lembut + sparkle
    foreach ($accents as [$cx, $cy, $cr, $col]) {
        $col = imagecolorallocatealpha($im, $col[0], $col[1], $col[2], $col[3]);
        imagefilledellipse($im, (int)$cx, (int)$cy, (int)$cr, (int)$cr, $col);
    }
    // stempel kecil di tengah bawah teks "Re:Strip"
    // (font sistem tidak pasti ada; pakai teks sederhana dengan built-in font arc)
    for ($i = 0; $i < 3; $i++) {
        imagefilledellipse($im, $W - 90, $H - (80 + $i * 60), 34, 34, imagecolorallocatealpha($im, 255, 255, 255, 20));
    }
    // lingkaran kecil seperti bubble di sudut
    imagefilledellipse($im, 70, 120, 60, 60, imagecolorallocatealpha($im, 255, 255, 255, 60));
    imagefilledellipse($im, $W - 70, $H - 200, 80, 80, imagecolorallocatealpha($im, 255, 255, 255, 45));
    imagefilledellipse($im, $W - 60, 300, 40, 40, imagecolorallocatealpha($im, 255, 255, 255, 55));
    imagefilledellipse($im, 55, $H - 420, 44, 44, imagecolorallocatealpha($im, 255, 255, 255, 50));

    $file = $dir . '/' . $name . '.png';
    imagepng($im, $file);
    imagedestroy($im);
    return 'frames/' . $name . '.png';
}

function slots(int $n): array {
    $out = [];
    $h = 0.268;
    $top = 0.09;
    for ($i = 0; $i < $n; $i++) {
        $out[] = ['x' => 0.09, 'y' => round($top + $i * ($h + 0.02), 5), 'w' => 0.82, 'h' => $h, 'r' => 0.06];
    }
    return $out;
}

// ---- Pastikan creator rena ada ----
$st = db()->prepare('SELECT id FROM creators WHERE username = ?');
$st->execute(['rena']);
$rid = $st->fetchColumn();
if (!$rid) {
    $st = db()->prepare('INSERT INTO creators (username, email, password_hash, display_name, bio) VALUES (?,?,?,?,?)');
    $st->execute(['rena', 'rena@restrip.test', password_hash('password123', PASSWORD_DEFAULT), 'Renata', 'Pembuat template pastel. Semua frame digambar dengan cinta.']);
    $rid = (int)db()->lastInsertId();
}
$rid = (int)$rid;

$defs = [
    // [nama, kategori, grad, accents, jumlah slot, desc, layout]
    ['Soft Pink Dream', 'Soft Pink', [[248,200,220],[255,228,236]], [[300,150,140,[233,140,180,50]],[450,600,120,[255,255,255,60]]], 4, 'Strip pastel pink lembut dengan aksen bubble putih.', 'strip'],
    ['Lavender Night', 'Lavender Dream', [[228,215,255],[214,237,255]], [[180,350,160,[160,130,220,45]],[500,1000,110,[255,255,255,55]]], 3, 'Nuansa lavender tenang dengan sentuhan baby blue.', 'strip'],
    ['Cute Dots', 'Cute Pastel', [[255,228,236],[247,187,212]], [[150,900,220,[255,255,255,70]],[470,300,90,[255,255,255,60]]], 6, 'Frame ceria dengan titik-titik pastel.', 'strip'],
    ['Vintage Frame', 'Vintage', [[247,236,222],[240,224,239]], [[300,800,180,[186,145,166,40]],[80,300,84,[255,255,255,80]]], 2, 'Nuansa vintage dengan bingkai hangat.', 'collage'],
    ['Minimal Clouds', 'Minimalist', [[214,237,255],[215,245,232]], [[120,250,110,[255,255,255,85]],[480,1400,130,[255,255,255,70]]], 3, 'Minimalis dengan awan pastel biru dan mint.', 'strip'],
    ['Birthday Sparkle', 'Birthday', [[255,241,180],[248,200,220]], [[300,300,150,[245,190,120,50]],[420,1100,100,[255,255,255,60]]], 4, 'Meriah untuk ulang tahun dengan kilau lembut.', 'strip'],
    ['Couple Hearts', 'Couple', [[250,210,226],[228,215,255]], [[160,700,130,[233,130,170,45]],[440,300,86,[255,255,255,60]]], 2, 'Frame mesra dengan hati pastel.', 'grid'],
    ['Scrapbook Mix', 'Scrapbook', [[255,247,240],[228,215,255]], [[110,400,120,[245,190,160,40]],[500,1300,120,[214,237,255,80]]], 6, 'Pola scrapbook bertekstur lembut.', 'collage'],
    ['Floral Spring', 'Floral', [[215,245,232],[255,228,236]], [[140,180,110,[173,215,196,55]],[460,900,130,[244,190,210,45]]], 3, 'Semerbak bunga dengan nuansa mint dan pink.', 'strip'],
    ['Graduation Day', 'Graduation', [[214,237,255],[228,215,255]], [[300,400,150,[120,170,230,40]],[140,1400,120,[255,255,255,55]]], 4, 'Rayakan kelulusan dengan frame biru-pastel.', 'strip'],
];

echo "Membuat " . count($defs) . " frame...\n";
$inserted = db()->prepare(
    'INSERT INTO templates (creator_id, name, category, description, canvas_w, canvas_h, slots_json, frame_path, layout, status, use_count)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)'
);
$i = 0;
foreach ($defs as $d) {
    [$name, $cat, $grad, $accents, $n, $desc, $layout] = $d;
    $slug = strtolower(str_replace(' ', '-', $name));
    try {
        $frame = make_frame($slug, $grad, $accents);
    } catch (Throwable $e) { echo "GAGAL frame $name\n"; continue; }
    $usage = [0, 2, 1, 0, 0, 0, 1, 0, 0, 0][$i % 10] + 12 - $i % 4;
    $inserted->execute([$rid, $name, $cat, $desc, $W, $H, json_encode(slots($n)), $frame, $layout, 'public', $usage]);
    $pid = (int)db()->lastInsertId();
    // isi statistik historis agar grafik menarik
    for ($d = 0; $d < 14; $d++) {
        $cnt = max(0, round(($usage / 14) * (0.5 + (($i + $d) % 5) / 4)));
        for ($k = 0; $k < $cnt; $k++) {
            $day = date('Y-m-d H:i:s', strtotime("-$d days") + rand(0, 80000));
            $st = db()->prepare('INSERT INTO template_usage (template_id, used_at) VALUES (?,?)');
            $st->execute([$pid, $day]);
        }
    }
    $i++;
}
echo "Selesai: $i template publik.\n";
