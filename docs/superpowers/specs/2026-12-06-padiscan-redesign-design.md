# PadiScan: redesign website inferensi

Tanggal: 2026-12-06 · Status: menunggu persetujuan

## Tujuan
Website inferensi (index.html) berganti nama menjadi **PadiScan** dan tampilannya tidak lagi terlihat seperti template buatan AI. Fungsinya tetap sama: unggah foto, model TF.js berjalan di browser, kelas ditampilkan. README ikut memakai nama baru.

- Non-goal: mengubah model, preprocessing, jumlah kelas, atau logika inferensi.
- Anti-goal: tampilan yang tetap cocok kalau namanya diganti produk lain; gradien, glow, emoji sebagai ikon; klaim akurasi yang tidak sesuai README (±86%).

## Pendekatan yang dipertimbangkan
- **A · Catatan lapangan** (dipilih): kertas hangat, Instrument Serif + Instrument Sans, hasil berbentuk label spesimen herbarium.
- B · Lab agronomi: grafit + Geist Mono. Kesannya teknis tapi dingin, dan tidak memakai font dari Notion.
- C · Senja di sawah: hero foto besar bergaya sinematik.
- Keputusan pengguna: **A, ditambah hero foto sawah dari C**.

## Desain
**Arah (unslop)**
- Produk: alat bantu mengenali penyakit tanaman dari satu foto, berjalan offline di browser.
- Karakter: tenang, teliti, membumi.
- Dunia: sawah pagi hari, buku catatan penyuluh, herbarium.
- Momen: (1) hero berisi foto sawah, (2) kartu hasil berbentuk label spesimen.
- Ciri khas: label spesimen bernomor (No. 0001, 0002, … per sesi).

**Foto hero:** foto 3 (sawah Indonesia dengan pohon kelapa, saung, dan matahari pagi), disimpan sebagai `assets/hero-sawah.webp`. Pengguna yang memastikan izin pakai fotonya.

**Susunan halaman**
1. Hero selebar layar dengan foto. Logo "PadiScan" dan link "Tentang model" ada di atas. Judul (Instrument Serif) dan subjudul diletakkan di area langit kosong di kanan atas. Ada scrim krem tipis di sisi kanan agar teks terbaca. Satu tombol utama: "Unggah foto".
2. Panel alat yang naik dari tepi bawah hero dan sedikit menumpuk di atasnya. Kiri: area unggah (klik, seret, tempel). Kanan: label spesimen berisi nomor, nama penyakit (serif), agen penyebab (kalau diketahui), kategori (Jamur/Hama/Normal), dan keyakinan. Di bawahnya 5 kemungkinan teratas dengan bar tipis: aksen hanya untuk peringkat pertama, sisanya netral.
3. Bagian "Tentang model" berisi catatan bahwa dataset yang dipakai adalah gandum, plus daftar 15 kelas. Footer sederhana.
4. Mobile: semua bertumpuk. Foto dipotong dengan object-position, teks tetap di area langit.

**Sistem visual**
- Warna: warm ramp. Light: bg #f7f4ee, card #fdfbf7, teks #1f1b16 / #5e554a / #7b7266. Dark: #161513 / #1c1a18 / #efe9de. Aksen hijau lumut (#4d7a2e di light, #9bc27e di dark), garis hairline 8%.
- Font: Instrument Sans 400/500 untuk antarmuka, Instrument Serif hanya untuk judul besar dan nama penyakit. Angka memakai tabular-nums. Huruf kapital hanya di awal kalimat.
- Ikon: SVG lucide inline (upload, image, triangle-alert, x), 18px, stroke 1.5. Tidak ada emoji.
- Spasi kelipatan 4px. Radius: kontrol 8, kartu 14, panel 20.
- Gerak: hanya transisi warna/opacity, plus bar hasil yang memanjang. Satu kurva easing, tanpa animasi berulang.

**Data:** `labels.json` mendapat field `agent` (nama latin penyebab, diisi hanya yang pasti, sisanya kosong).

**README:** judul menjadi "PadiScan", isi lainnya tetap.

## Diserahkan ke pembuat
Teks persisnya, nilai scrim, dan titik potong foto di mobile. Semuanya mengikuti aturan unslop dan diverifikasi lewat screenshot desktop, mobile, dan mode gelap, ditambah uji prediksi ulang (contoh Fusarium tetap ≈99,9%).
