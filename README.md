# Kota Neon v4

Game open world 3D orisinal untuk browser. HTML, CSS, dan JavaScript (WebGL) statis. Tanpa library, CDN, file aset, atau proses build.

## Struktur
```
index.html          halaman utama, acuan GitHub Pages
css/style.css       tampilan HUD, menu, tombol sentuh
src/engine/         grafis WebGL, kamera, audio
src/world/          kota, model, interior
src/game/           mobil, lalu lintas, pemain, rumah, mekanisme
src/jobs/           pekerjaan, shift, aksi kerja, tampilan ruangan
src/ui/             HUD, menu, kontrol
src/main.js         titik mulai
tests/smoke.py      uji otomatis (opsional)
```
Tanpa library eksternal: tidak ada yang diunduh dari CDN.

## Pekerjaan
Cari pintu bercahaya (nama gedung muncul di atasnya) atau tekan **J / 💼** lalu **Arahkan**. Masuk dengan **F**, bicara dengan atasan, mulai shift, lalu ikuti panah.

| Tempat | Peran | Aksi |
|---|---|---|
| 🍜 Warung Senja | Pramusaji & dapur | catat pesanan, pilih bahan, masak, sajikan |
| 🔧 Bengkel Cahaya | Mekanik | diagnosis, pilih suku cadang, pasang |
| 🏥 Klinik Pelita | Asisten perawat | dengar keluhan, periksa, pilih perlengkapan, bantu |
| 🛒 Toko Pijar | Kasir | pindai barang, hitung kembalian |
| 📦 Gudang Kilat | Sortir & kurir | sortir warna, berkendara, serahkan paket |
| 🚒 Pos Damkar Neon | Pemadam | pakai perlengkapan, berkendara, padamkan api |

Upah dan pengalaman bergantung pada penilaian bintang. Satu shift memakai 22% energi; pulihkan dengan tidur di rumah atau makan di Warung Senja. Karier tersimpan otomatis. Shift yang sedang berjalan **tidak** tersimpan jika halaman ditutup.

## Kontrol
| Aksi | Komputer | Sentuh |
|---|---|---|
| Jalan / setir | WASD / panah | Joystick |
| Lari / jalan pelan | Shift / Z | LARI / dorong joystick sedikit |
| Lompat / drift | Spasi | LOMPAT / DRIFT |
| Naik, turun, masuk rumah | F atau E | NAIK / TURUN / MASUK RUMAH |
| Kamera | Klik lalu gerakkan mouse, roda untuk zoom | Geser layar |
| Luruskan kamera | V | ◎ |
| Reset mobil | R | Tahan 📢 |
| Daftar pekerjaan | J | 💼 Kerja |
| Aksi kerja | Tahan/tekan Spasi atau F, angka 1–9 untuk pilihan, X tutup | Tombol di panel |
| Jeda | P / Esc | ❚❚ |

## Rumah save
Rumah ditandai kotak biru di minimap. Jalan ke pintu depan lalu tekan **F / MASUK RUMAH**. Di sana bisa menyimpan, tidur sampai pagi atau malam, serta ekspor/impor simpanan. Mobil yang diparkir di halaman ikut tersimpan. Tidak bisa masuk saat dikejar polisi.

Uang dan jumlah misi tersimpan otomatis. Simpanan berada di browser masing-masing, jadi gunakan **Ekspor/Impor** untuk pindah perangkat.

## GitHub Pages
Upload semua isi folder ini ke root repository, lalu buka **Settings → Pages → Deploy from a branch → main / (root)**.

## Aset
Model, pola permukaan, langit, dan suara dibuat lewat kode. Font dan emoji memakai bawaan perangkat. Tidak berafiliasi dengan game atau penerbit mana pun.
