# ReFake Studio

Generator tangkapan layar palsu (chat, komentar, story, post, feed, activity,
inbox, profile, screens) untuk 17 platform: WhatsApp, iMessage, Instagram,
TikTok, Messenger, X, Telegram, Discord, Facebook, Snapchat, YouTube, Threads,
LinkedIn, Spotify, LINE, WeChat, Pinterest.

## Akses (XAMPP)

- http://localhost/au-tiktok-studio/  → redirect ke `dist/`
- Langsung: http://localhost/au-tiktok-studio/dist/?platform=whatsapp&mode=chat
- Build: `npm run build` (tsc --noEmit + vite build ke `dist/`)

## Backend akun (login/daftar)

Login dan pendaftaran memakai endpoint PHP `api/auth.php`. Akun disimpan di
SQLite (`data/au-studio.sqlite`), password disimpan sebagai hash, dan login
menggunakan sesi PHP. Database dibuat otomatis saat endpoint pertama kali
dipakai. Pastikan Apache XAMPP menjalankan PHP dengan ekstensi `pdo_sqlite`
aktif dan folder `data/` dapat ditulis oleh Apache. File database tidak masuk
Git.

Untuk membuka web lewat XAMPP, jalankan Apache lalu buka
`http://localhost/au-tiktok-studio/`. Untuk Vite, jalankan Apache XAMPP juga
(port standar 80), lalu `npm run dev`; proxy `/api` di Vite meneruskan request
ke instalasi `/au-tiktok-studio/api/auth.php` di Apache. Tanpa backend PHP,
popup login/daftar akan menampilkan pesan koneksi gagal.

## Struktur

```
index.html              # entry Vite (main-fake.tsx)
index.php               # redirect ke dist/
src/main-fake.tsx       # mount React
src/fake/
  data.ts               # tipe Scene, tema 17 platform, FORMATS_BY_PLATFORM, preset galeri
  Screens.tsx           # renderer layar HP: Chat, Post, Comments, Story, Inbox, Activity, Feed, Screens + Device (iPhone/Android)
  Profiles.tsx          # layar Profile khusus tiap platform
  Panels.tsx            # panel editor (Content/Display/Status bar/Scene)
  BrandLogo.tsx         # logo SVG platform asli
  icons.tsx             # ikon SVG (tanpa emoji)
  FakeApp.tsx           # shell: landing, Editor, Projects, Gallery, Exports, auth lokal
  fake.css              # tema terang/gelap, layout stage kiri + panel kanan
```

## Fitur

- Format per platform mengikuti aplikasi aslinya (WhatsApp tanpa Comments, Instagram tanpa Inbox, dll.)
- Panel Content: edit pesan CRUD, bulk edit, foto, author, komentar, feed, highlights, grid foto profile
- Panel Display: dark mode, warna bubble, wallpaper, ukuran font, radius — tersimpan per platform
- Panel Status bar: jam, baterai, operator, tipe jaringan, sinyal, Wi-Fi
- Device: iPhone & Android (6 model masing-masing), zoom & fit, ekspor PNG 3×
- Projects (localStorage), Gallery preset, Exports (8 terakhir), login/daftar lokal
