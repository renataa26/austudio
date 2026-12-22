# Restrip — Photobooth Digital

Photobooth digital bertema soft pink pastel dengan glassmorphism dan bubble UI.
Pengunjung bisa memakai photobooth tanpa login. Creator bisa mendaftar untuk
membuat dan mengelola template frame photostrip.

## Menjalankan lewat XAMPP

1. Pastikan **Apache** dan **MySQL** aktif di XAMPP Control Panel.
2. Import database:
   - Buka http://localhost/phpmyadmin
   - Menu **Import** → pilih file `sql/database.sql` → **Go**
   - (atau lewat terminal: `mysql -u root < sql/database.sql`)
3. Jalankan seed template contoh (butuh ekstensi GD, sudah aktif):
   ```
   cd C:\xampp\htdocs\restrip-studio
   C:\xampp\php\php.exe seed\seed.php
   ```
4. Buka website: **http://127.0.0.1/restrip-studio/**

## Struktur folder

```
restrip-studio/
├── index.php              # Router halaman (?page=home|gallery|booth|template|creator|dashboard|editor)
├── api/
│   ├── config.php         # Koneksi DB + helper JSON + validasi slot
│   ├── auth.php           # Register, login, logout, profil creator
│   ├── templates.php      # CRUD template + katalog publik
│   └── stats.php          # Statistik pemakaian (track, mine, public)
├── pages/
│   ├── home.php           # Landing page
│   ├── gallery.php        # Katalog template (search, filter, sort)
│   ├── template.php       # Preview besar template
│   ├── booth.php          # Photobooth (kamera, countdown, filter, unduh)
│   ├── creator.php        # Login / registrasi creator
│   ├── dashboard.php      # Dashboard creator (sidebar glass)
│   └── editor.php         # Editor template visual
├── public/
│   ├── media.php          # Penyaji file frame dari data/
│   └── assets/
│       ├── css/styles.css # Tema pastel glassmorphism + bubble
│       └── js/            # app.js, gallery.js, booth.js, dashboard.js, editor.js
├── includes/ui.php        # Header, footer, bubble dekoratif
├── sql/database.sql       # Skema + creator demo
├── seed/seed.php          # Generator 9 template pastel contoh
└── data/frames/           # Frame PNG yang diupload creator
```

## Login creator demo

- URL: http://127.0.0.1/restrip-studio/?page=creator
- Username: **rena**
- Password: **password123**

## Cara membuat & publish template

1. Login sebagai creator → **Dashboard** → **Create Template**.
2. Isi nama, kategori, deskripsi, layout, dan ukuran canvas (ada preset).
3. Upload **frame PNG transparan** (foto akan tampak melalui lubang frame).
4. Tambah slot foto, geser untuk memindahkan, tarik titik pink untuk resize.
   Bisa juga atur posisi/ukuran lewat slider, Undo/Redo dengan `Ctrl+Z`/`Ctrl+Y`.
5. Klik **Preview Foto** untuk mengetes dengan foto contoh.
6. **Simpan Draft** untuk menyimpan tanpa mempublikasi, atau **Publikasikan**
   agar template tampil di galeri dan bisa dipakai pengunjung.
7. Kelola template (edit, publikasi/private, hapus, statistik) di
   **Dashboard → My Templates / Analytics**.

## Catatan privasi

Foto pengunjung diproses sepenuhnya di browser dan **tidak disimpan di server**.
Hasil photostrip hanya tersimpan saat pengunjung mengunduh PNG.
