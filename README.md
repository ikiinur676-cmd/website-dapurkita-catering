# DapurKita Catering

Website pemesanan catering online (simulasi) untuk **UAS Pemrograman Web 1**.

## 1. Identitas Mahasiswa

| | |
|---|---|
| Nama | `[ISI NAMA LENGKAP]` |
| NIM | `[ISI NIM]` |
| Kelas | `[ISI KELAS]` |
| Mata Kuliah | Pemrograman Web 1 |

## 2. Nomor Absensi

**23**

## 3. Tema

Website Pemesanan Catering

## 4. Deskripsi Project

DapurKita Catering adalah website bisnis catering satu halaman (single page) dengan enam bagian: Beranda, Tentang Kami, Menu, Paket, Pemesanan, dan Pesanan Saya. Pelanggan dapat melihat menu, memilih paket, mengisi formulir, dan mengelola daftar pesanan. Semua data pesanan disimpan di LocalStorage browser.

Website ini adalah **simulasi pemesanan**. Tidak ada pembayaran online dan tidak ada backend atau database.

## 5. Tujuan Website

Memudahkan pelanggan memesan makanan catering secara online: melihat menu, memilih paket, menentukan tanggal dan jam pengiriman, serta melihat daftar pesanan.

## 6. Daftar Fitur

- Navbar responsif dengan menu hamburger di layar kecil.
- Menu dimuat dari `data/menu.json` memakai AJAX.
- Pencarian menu dan filter kategori.
- 3 paket catering dengan tombol Pesan Paket.
- Formulir pemesanan dengan validasi (nama, WhatsApp, alamat, pilihan, jumlah, tanggal, jam).
- Harga dan total dihitung otomatis.
- Notifikasi (toast) sukses dan gagal.
- Daftar pesanan: tambah, lihat detail (modal), hapus, dan total per pesanan.
- Data pesanan tersimpan di LocalStorage.
- FAQ accordion dengan efek jQuery.

## 7. Teknologi

HTML5, CSS3 (Flexbox, Grid, media query), JavaScript, jQuery 3.7.1 (CDN), AJAX, JSON, LocalStorage. Font: Fraunces dan DM Sans (Google Fonts).

## 8. Struktur Folder

```
dapurkita-catering/
├── index.html
├── README.md
├── PANDUAN_VIDEO.md
├── css/style.css
├── js/script.js
├── data/menu.json
└── assets/images/   (ilustrasi SVG lokal)
```

## 9. Cara Menjalankan

AJAX tidak berjalan jika `index.html` dibuka langsung (`file://`). Gunakan server lokal:

1. Buka folder project di VS Code.
2. Pasang ekstensi **Live Server**.
3. Klik kanan `index.html`, pilih **Open with Live Server**.
4. Website terbuka di `http://127.0.0.1:5500`.

Alternatif tanpa VS Code: jalankan `python -m http.server 8000` di folder project, lalu buka `http://localhost:8000`.

Koneksi internet dibutuhkan untuk memuat jQuery dan font dari CDN.

## 10. Penerapan Materi

| Materi | Penerapan | Lokasi |
|---|---|---|
| HTML5 | Tag semantik `header`, `nav`, `main`, `section`, `article`, `form`, `aside`, `footer` | `index.html` |
| CSS3 | CSS eksternal, Flexbox (navbar, toolbar), Grid (kartu, hero, form), hover, transition, media query | `css/style.css` |
| JavaScript | Hitung harga, validasi form, kelola data pesanan | `js/script.js` bagian 2, 8, 9 |
| DOM | `getElementById`, `querySelector`, `createElement`, `appendChild`, `remove`, `textContent` | `renderMenu`, `renderPesanan` |
| Event Handling | `addEventListener` untuk `click`, `submit`, `input`, `change` | bagian 5, 7, 8 |
| jQuery | Seleksi elemen, `fadeIn`, `fadeOut`, `slideUp`, `slideDown`, `toggleClass`, event delegation | toast, halaman, FAQ, modal |
| AJAX | `$.ajax()` mengambil `data/menu.json` tanpa reload | fungsi `muatMenu()` |
| LocalStorage | `setItem` dan `getItem` pada key `dapurkita_pesanan` | bagian 3 |

## 11. Screenshot

| Beranda | Menu |
|---|---|
| `[TEMPEL SCREENSHOT]` | `[TEMPEL SCREENSHOT]` |

| Pemesanan | Pesanan Saya |
|---|---|
| `[TEMPEL SCREENSHOT]` | `[TEMPEL SCREENSHOT]` |

## 12. Video Tutorial

`[TEMPEL TAUTAN VIDEO YOUTUBE/DRIVE]`

## 13. Repository GitHub

`[TEMPEL TAUTAN REPOSITORY]`

## Catatan

Gambar menu adalah ilustrasi SVG buatan sendiri di `assets/images/`. Kamu bisa menggantinya dengan foto asli: taruh file di folder yang sama lalu ubah nilai `gambar` di `data/menu.json`. Testimoni dan kontak adalah data contoh.
