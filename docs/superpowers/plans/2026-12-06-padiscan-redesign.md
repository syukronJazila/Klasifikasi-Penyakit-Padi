# PadiScan redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ganti nama website menjadi PadiScan dan terapkan desain "Catatan lapangan + hero foto sawah" tanpa mengubah logika inferensi.

**Architecture:** Situs statis (GitHub Pages). `index.html` + `assets/style.css` + `assets/app.js` + `assets/labels.json`, model TF.js di `tfjs_model/`. Tidak ada build step, tidak ada test runner; verifikasi lewat browser lokal (`python3 -m http.server`).

**Tech Stack:** HTML/CSS/vanilla JS, TensorFlow.js 4.22.0 (jsDelivr), Google Fonts (Instrument Sans, Instrument Serif), ikon SVG lucide inline.

**Spec:** `docs/superpowers/specs/2026-12-06-padiscan-redesign-design.md`

## Global Constraints
- Nama produk: `PadiScan`.
- Preprocessing tetap: resize bilinear 224×224, `x/127.5 - 1`; `MODEL_URL = "tfjs_model/model.json"`.
- Warm ramp light: bg `#f7f4ee`, card `#fdfbf7`, teks `#1f1b16` / `#5e554a` / `#7b7266`; dark: `#161513` / `#1c1a18` / `#efe9de`; aksen `#4d7a2e` (light) / `#9bc27e` (dark); hairline 8%.
- Font: Instrument Sans 400/500 (UI), Instrument Serif hanya untuk judul hero & nama penyakit. Tanpa emoji di UI, tanpa gradien hue, tanpa glow, tanpa animasi berulang.
- Spasi kelipatan 4; radius kontrol 8, kartu 14, panel 20; easing `cubic-bezier(0.22, 1, 0.36, 1)`.

## Review Focus
- Foto portrait/sangat besar (mis. 4000×3000 dari HP) → preview tetap pas, prediksi jalan.
- File bukan gambar di-drop → pesan error, tidak crash.
- Gambar diunggah sebelum model selesai dimuat → otomatis diklasifikasi setelah siap.
- Layar 375px → tanpa scroll horizontal, teks hero terbaca di atas foto.
- Mode gelap sistem → semua teks kontras, hero tetap terbaca.

---

### Task 1: Aset dan data
**Files:** Create `assets/hero-sawah.webp` (salinan foto 3, 1000×604). Modify `assets/labels.json`.
- [ ] Salin foto; tambah field `agent` (string, kosong jika tak pasti) di setiap entri, urutan kelas tidak berubah.
- [ ] Verifikasi: `python3 -c "import json;d=json.load(open('assets/labels.json'));assert len(d)==15 and all('agent' in x for x in d)"`.

### Task 2: Markup dan gaya
**Files:** Modify `index.html`, `assets/style.css`.
**Produces (ID yang dipakai app.js):** `model-status`, `model-status-text`, `dropzone`, `file-input`, `preview`, `dropzone-hint`, `btn-pick`, `btn-hero`, `btn-reset`, `result-empty`, `result`, `spec-no`, `spec-date`, `top-type`, `top-name`, `top-agent`, `top-conf`, `top-desc`, `low-conf`, `topk`, `timing`, `class-list`.
- [ ] Hero selebar layar berisi foto, teks di kanan atas dengan scrim krem; panel alat menumpuk ke tepi bawah hero; bagian "Tentang model" + catatan dataset gandum; footer.
- [ ] Verifikasi: halaman render tanpa error console.

### Task 3: Logika tampilan
**Files:** Modify `assets/app.js`.
- [ ] Penomoran spesimen per sesi (`No. 0001`), tanggal lokal `id-ID`, agen penyebab disembunyikan jika kosong, angka persen format `id-ID` 1 desimal, `btn-hero` menggulir ke panel & membuka pemilih file.
- [ ] Verifikasi: sampel Fusarium dari `images/contoh_inference.png` → "Fusarium Head Blight" ≈99,9%.

### Task 4: README
**Files:** Modify `readme.md` (judul baris 1 saja).
- [ ] Judul → `# 🌾 PadiScan: Wheat Plant Disease Classification`.

### Task 5: Verifikasi akhir
- [ ] Screenshot desktop, mobile 375px, mode gelap; cek checklist unslop; cek Review Focus.
