# AU Studio - Fake App Generator Suite

Generator fake sosmed iOS untuk cerita AU, mirip fakedetail.com.
Semua teks bisa diedit langsung di layar HP preview (klik teksnya).

## Akses

- XAMPP: http://localhost/au-tiktok-studio/dist/
- Dev: `npm run dev` lalu buka http://localhost:5173
- Build: `npm run build` (output ke dist/)

## Generator yang berfungsi penuh (33)

TikTok: Post (fitur chapter + komentar + profil), Profile, Comment
WhatsApp: Chat (dark mode + wallpaper custom), Group, Dark Chat, Status, Call
Instagram: Post, Story, Profile, Comment, Reel, DM, Group DM
X: Tweet; iMessage: chat; Telegram: Chat, Group, Dark, Channel
Snapchat: Chat; Facebook: Post; YouTube: Video, Shorts
Netflix: Home; Pinterest: Home; LinkedIn: Feed
Threads: Post; Spotify: Now Playing
LINE, WeChat, Messenger: Chat (via template)

## Fitur utama

- Frame iPhone glass: Dynamic Island, home indicator, tombol samping
- Status bar iOS asli (jam kiri, sinyal + operator + wifi + baterai kanan)
- Semua teks edit inline di preview via komponen Inline.tsx
- WhatsApp Chat punya dark mode + upload wallpaper foto sendiri
- Composer WhatsApp iOS: + hijau, kapsul putih, kamera dalam, mic luar
- Header WA: putih, nama kontak hitam, ikon aksi biru iOS #007aff
- Bubble WA: masuk putih, keluar hijau #d9fdd3 (light) / #005c4b (dark)
- Ekspor PNG layar HP (di TikTok Post)
- Home page dikelompokkan per aplikasi

## Arsitektur

- src/generators.ts: daftar semua generator (id, nama, emoji, app, template?)
- src/templates.ts: tema warna untuk generator chat universal
- src/apps/template/ChatTemplateGenerator.tsx: chat generator berbasis tema
- src/apps/<nama>/: types.ts + <Nama>Generator.tsx per generator
- Tambah generator: buat folder, tulis komponen, daftar di generators.ts + App.tsx

## Catatan

- Referensi visual: C:\Users\nayla\OneDrive\template au - Copy (2)\ (folder per app berisi PNG)
- Data TikTok Post persist di localStorage; generator lain belum
- Font iOS: system-ui / -apple-system (SF Pro), bukan Roboto
- Ikon harus SVG, jangan emoji (emoji dianggap jelek oleh user)
