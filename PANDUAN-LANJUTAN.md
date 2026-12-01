# Panduan Melanjutkan Proyek Kota Neon

File ini untuk pemilik proyek, kolaborator, atau asisten AI di sesi/chat baru.

## Prompt pembuka untuk chat baru
> Lanjutkan proyek Kota Neon. Baca PANDUAN-LANJUTAN.md, CHANGELOG.md, lalu file di folder src yang terkait (saya lampirkan). Tetap statis untuk GitHub Pages, tanpa library, CDN, atau aset pihak ketiga. Tugas berikutnya: ...

Lampirkan ZIP repository, karena chat baru belum tentu bisa melihat file dari chat lama.

## Aturan proyek
1. Statis murni: tanpa server, build, npm, atau CDN.
2. Path relatif saja (`src/...`), agar jalan di GitHub Pages dan saat dibuka langsung dari folder.
3. Script klasik, **bukan** ES module. Semua file berbagi satu lingkup global, jadi nama tingkat atas harus unik.
4. **Urutan `<script>` di index.html penting.** Kode yang langsung berjalan hanya boleh memakai hal yang sudah dimuat sebelumnya. Isi fungsi boleh memanggil fungsi dari file mana pun.
5. Aset harus orisinal. Jangan memakai nama, logo, karakter, peta, musik, atau model dari game, merek, atau karya orang lain.
6. Setiap rilis, naikkan `?v=4` di index.html agar browser tidak memakai file lama.

## Peta file (sesuai urutan muat di index.html)
| File di src/ | Isi |
|---|---|
| engine/core.js | utilitas, ukuran kota, lokasi khusus, JOB_BLOCKS |
| engine/shaders.js, geometry.js | WebGL, material, bentuk 3D |
| world/world.js, models.js | kota, rumah, SPBU, mobil, manusia |
| jobs/data.js | **daftar pekerjaan, stasiun, urutan aksi**, posisi pintu |
| world/interiors.js | fasad pintu dan isi ruangan |
| game/state.js, traffic.js, gameplay.js | pengaturan, simpanan, mobil, update |
| engine/matrix.js, game/player.js, engine/camera.js | gambar model, jalan kaki, kamera |
| jobs/shift.js, actions.js | alur shift, mini-aksi, dialog, panel karier |
| game/house.js, mechanics.js | rumah save, lampu, bensin |
| engine/render.js, jobs/view.js | render kota dan ruangan, api, label |
| ui/hud.js, engine/audio.js, ui/ui.js, main.js | HUD, suara, input, loop |

## Menambah pekerjaan baru
1. Tambah objek di `JOBS` (jobs/data.js): `id, name, role, icon, color, block, base, boss, hello, stations, steps()`.
2. Daftarkan blok yang sama di `JOB_BLOCKS` (engine/core.js). Pakai blok biasa, bukan taman, rumah, atau SPBU.
3. Tambah perabot, NPC, dan warna dinding di `makeRoom` (world/interiors.js), serta nama stasiun di `names` (jobs/view.js).
4. Jenis langkah: `talk, choice, hold, timing, scan, sort, drive`. Langkah dalam ruangan memakai `at`, luar ruangan memakai `p`.
5. Tamatkan sekali dari awal sampai akhir sebelum upload.

## Konvensi
- Koordinat: x ke timur, z ke selatan, y ke atas, satuan kira-kira meter.
- Sudut `a`: arah depan = (cos a, sin a). Setir positif = belok kanan.
- Lalu lintas di lajur kiri. Arah `d`: 0 timur, 1 selatan, 2 barat, 3 utara.
- Kota 6×6 blok (`NB`, `BL`). Tabrakan memakai kotak di `solids`.
- Blok (2,3) = rumah, blok (3,2) = SPBU.
- Material shader (angka `m`): 1 apartemen, 2 aspal, 3 air, 4 menyala, 5 cat mobil, 6 kaca/logam, 7 gedung kaca, 8 trotoar, 9 rumput, 10 pasir, 11 daun, 12 toko, 13 bata, 14 kulit/kain.

## Simpanan (localStorage)
- `kotaNeonSave3`: `{money, done, energy, jobs:{id:{xp,shifts,best}}, home:null|{hp, clock, stamp, car:null|{model,col,hp,fuel,police}}}`
- `kotaNeonSettings2`: pengaturan (indeks pilihan)
- `kotaNeonSave1`: format lama, hanya dibaca untuk migrasi
Jika format diubah, perbarui `cleanSave()` di house.js dan sediakan migrasi.

## Cara menambah
- **Pengaturan:** tambah baris di `SCHEMA` (state.js): `['kunci','Label',['A','B'],0]`, lalu pakai `cfg.kunci`. Menu dibuat otomatis.
- **Bangunan khusus:** buat fungsi seperti `fuelBlock` di world.js, daftarkan di perulangan blok, dan tambahkan ke `solids`.
- **Misi lepas:** ubah `newMission`, `missionText`, `updateMission` di gameplay.js (perhatikan `save.done%3`).
- **Mekanisme baru:** buat di mechanics.js, panggil dari `update()` di gameplay.js.

## Uji sebelum upload
```bash
pip install playwright && python -m playwright install chromium
python tests/smoke.py
```
Lalu coba manual di HP asli: jalan, kamera, naik/turun, simpan di rumah, muat ulang.

## Belum diuji / keterbatasan
- FPS di HP asli, Safari/iOS, suara, dan getar belum diverifikasi.
- Grafik masih low-poly. Interior rumah belum ada (berupa panel menu).
- NPC diam di tempat, belum punya jadwal atau animasi antre.
- Progres shift yang sedang berjalan tidak disimpan.
- Pohon, bangku, dan tiang belum punya tabrakan.

## Ide lanjutan
Interior rumah, NPC berjalan dan berjadwal, ganti pakaian, beli mobil, motor atau perahu, peta lebih luas, navigasi rute di minimap, tekstur dan model buatan sendiri (file di folder `assets/`), mode offline (PWA).
