<?php
// Elemen UI bersama: header glass + bubble dekoratif + footer.
declare(strict_types=1);

function media_url(?string $p): ?string {
    return $p ? 'public/media.php?path=' . rawurlencode($p) : null;
}

function bubble_field(): void {
    echo '<div class="bubble-field" aria-hidden="true">';
    for ($i = 1; $i <= 9; $i++) {
        $size = 26 + ($i * 13) % 70;
        $left = ($i * 11) % 96;
        $delay = ($i * 1.7) % 12;
        $dur = 14 + ($i * 2.3) % 10;
        $cls = ['b-pink', 'b-lav', 'b-blue', 'b-mint', 'b-yellow'][$i % 5];
        echo "<span class=\"bubble $cls\" style=\"width:{$size}px;height:{$size}px;left:{$left}%;animation-delay:-{$delay}s;animation-duration:{$dur}s\"></span>";
    }
    echo '</div>';
}

function site_header(string $active = 'home'): void {
    $links = [
        'home' => ['index.php?page=home', 'Beranda'],
        'booth' => ['index.php?page=booth', 'Photobooth'],
        'gallery' => ['index.php?page=gallery', 'Galeri'],
        'fakeapp' => ['index.php?page=fakeapp', 'Fake App'],
        'creator' => ['index.php?page=creator', 'Creator'],
    ];
    echo '<header class="glass-nav"><nav class="nav-inner">';
    echo '<a class="brand" href="index.php?page=home"><span class="brand-mark">R</span><span class="brand-text">Restrip</span></a>';
    echo '<button class="nav-burger" id="navBurger" aria-label="Menu"><span></span><span></span><span></span></button>';
    echo '<div class="nav-links" id="navLinks">';
    foreach ($links as $key => [$url, $label]) {
        $cls = $key === $active ? ' active' : '';
        echo "<a class=\"nav-link$cls\" href=\"$url\">$label</a>";
    }
    echo '</div>';
    echo '<div class="nav-actions"><a class="btn btn-ghost btn-sm" href="index.php?page=creator">Login Creator</a>';
    echo '<a class="btn btn-primary btn-sm" href="index.php?page=booth">Mulai Foto</a></div>';
    echo '</nav></header>';
}

function site_footer(): void {
    $y = date('Y');
    echo '<footer class="site-footer"><div class="footer-grid">';
    echo '<div class="footer-brand"><a class="brand" href="index.php?page=home"><span class="brand-mark">R</span><span class="brand-text">Restrip</span></a>';
    echo '<p>Photobooth digital yang mengubah momen manis menjadi photostrip estetik. Ambil foto, pilih frame pastel, unduh hasilnya.</p></div>';
    echo '<div class="footer-col"><h4>Jelajahi</h4><a href="index.php?page=home">Beranda</a><a href="index.php?page=booth">Photobooth</a><a href="index.php?page=gallery">Galeri Template</a></div>';
    echo '<div class="footer-col"><h4>Creator</h4><a href="index.php?page=creator">Login / Daftar</a><a href="index.php?page=dashboard">Dashboard</a><a href="index.php?page=editor">Buat Template</a></div>';
    echo '<div class="footer-col"><h4>Bantuan</h4><a href="index.php?page=home#faq">FAQ</a><a href="index.php?page=home#cara-kerja">Cara Kerja</a></div>';
    echo '</div><div class="footer-bottom"><span>&copy; ' . $y . ' Restrip. Dibuat dengan warna pastel.</span><span class="footer-dots">* * *</span></div></footer>';
}
