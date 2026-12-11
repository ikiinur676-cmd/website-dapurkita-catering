/* =========================================================
   DapurKita Catering - script.js
   Isi: navigasi halaman, AJAX menu, filter, form + validasi,
        perhitungan harga, LocalStorage, jQuery effect.
   ========================================================= */
$(function () {
  'use strict';

  // ---------- 1. DATA & KONSTANTA ----------
  var KUNCI_STORAGE = 'dapurkita_pesanan';   // nama key di LocalStorage
  var daftarMenu = [];                       // diisi dari menu.json (AJAX)
  var daftarPaket = [];                      // diisi dari menu.json (AJAX)
  var pesanan = ambilPesanan();              // array pesanan dari LocalStorage

  // ---------- 2. FUNGSI BANTU ----------
  // Format angka menjadi Rupiah, contoh: 25000 -> "Rp 25.000"
  function rupiah(angka) {
    return 'Rp ' + Number(angka).toLocaleString('id-ID');
  }

  // Tanggal hari ini dalam format YYYY-MM-DD (sesuai input type="date")
  function hariIni() {
    var d = new Date();
    var bulan = String(d.getMonth() + 1).padStart(2, '0');
    var tgl = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + bulan + '-' + tgl;
  }

  // Ubah "2026-12-25" menjadi "25 Desember 2026"
  function formatTanggal(iso) {
    var p = iso.split('-');
    var tanggal = new Date(p[0], p[1] - 1, p[2]);
    return tanggal.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  // Buat elemen dengan DOM: createElement + textContent (aman dari XSS)
  function buatEl(tag, kelas, teks) {
    var el = document.createElement(tag);
    if (kelas) { el.className = kelas; }
    if (teks !== undefined) { el.textContent = teks; }
    return el;
  }

  // Cari menu/paket berdasarkan id
  function cariItem(id) {
    var semua = daftarMenu.concat(daftarPaket);
    return semua.filter(function (x) { return x.id === id; })[0];
  }

  // ---------- 3. LOCALSTORAGE ----------
  function ambilPesanan() {
    try {
      var data = localStorage.getItem(KUNCI_STORAGE);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];   // jika data rusak, mulai dari kosong
    }
  }
  function simpanPesanan() {
    try {
      localStorage.setItem(KUNCI_STORAGE, JSON.stringify(pesanan));
    } catch (e) {
      tampilToast('Data tidak bisa disimpan di browser ini.', 'gagal');
    }
  }

  // ---------- 4. NOTIFIKASI (TOAST) ----------
  var timerToast;
  function tampilToast(pesan, jenis) {
    var $toast = $('#toast');
    clearTimeout(timerToast);
    $toast.stop(true, true)
      .removeClass('sukses gagal').addClass(jenis)
      .text(pesan).fadeIn(250);                      // jQuery: fadeIn
    timerToast = setTimeout(function () { $toast.fadeOut(400); }, 3500); // jQuery: fadeOut
  }

  // ---------- 5. NAVIGASI ANTAR HALAMAN ----------
  var halamanValid = ['beranda', 'tentang', 'menu', 'paket', 'pemesanan', 'pesanan'];

  function tampilHalaman(id) {
    if (halamanValid.indexOf(id) === -1) { id = 'beranda'; }
    $('.page').stop(true, true).hide();
    $('#' + id).fadeIn(300);
    $('.nav-links a').removeClass('active')
      .filter('[data-page="' + id + '"]').addClass('active');
    $('#nav-links').removeClass('open');
    $('#btn-menu').attr('aria-expanded', 'false');
    window.scrollTo(0, 0);
    if (id === 'pesanan') { renderPesanan(); }
  }

  // Semua link ber-atribut data-page memakai satu event handler
  $(document).on('click', 'a[data-page]', function (e) {
    e.preventDefault();
    var id = $(this).data('page');
    history.pushState(null, '', '#' + id);
    tampilHalaman(id);
  });
  window.addEventListener('popstate', function () {
    tampilHalaman(location.hash.replace('#', ''));
  });
  document.getElementById('btn-menu').addEventListener('click', function () {
    var terbuka = $('#nav-links').toggleClass('open').hasClass('open');
    this.setAttribute('aria-expanded', terbuka);
  });

  // ---------- 6. AJAX: AMBIL DATA MENU DARI JSON ----------
  function muatMenu() {
    $.ajax({
      url: 'data/menu.json',
      method: 'GET',
      dataType: 'json'
    }).done(function (data) {
      daftarMenu = data.menu;
      daftarPaket = data.paket;
      isiKategori();
      renderMenu();
      renderPaket();
      isiPilihanForm();
      $('#status-menu').slideUp(200);               // jQuery: slideUp
    }).fail(function () {
      $('#status-menu').addClass('error').text(
        'Menu gagal dimuat. Jalankan website lewat Live Server (bukan buka file langsung) lalu refresh halaman.'
      );
      tampilToast('Gagal memuat data menu.', 'gagal');
    });
  }

  // Isi dropdown kategori dari data (tanpa duplikat)
  function isiKategori() {
    var sudah = [];
    var select = document.getElementById('filter-kategori');
    daftarMenu.forEach(function (m) {
      if (sudah.indexOf(m.kategori) === -1) {
        sudah.push(m.kategori);
        var opt = buatEl('option', '', m.kategori);
        opt.value = m.kategori;
        select.appendChild(opt);
      }
    });
  }

  // ---------- 7. RENDER MENU (+ pencarian & filter) ----------
  function renderMenu() {
    var kata = document.getElementById('cari-menu').value.trim().toLowerCase();
    var kategori = document.getElementById('filter-kategori').value;
    var wadah = document.getElementById('daftar-menu');
    wadah.innerHTML = '';                                 // kosongkan dulu

    var hasil = daftarMenu.filter(function (m) {
      var cocokKata = m.nama.toLowerCase().indexOf(kata) !== -1 || m.deskripsi.toLowerCase().indexOf(kata) !== -1;
      var cocokKategori = kategori === 'semua' || m.kategori === kategori;
      return cocokKata && cocokKategori;
    });

    if (hasil.length === 0) {
      wadah.appendChild(buatEl('p', 'notice', 'Menu tidak ditemukan. Coba kata kunci atau kategori lain.'));
      return;
    }

    hasil.forEach(function (m) {
      var kartu = buatEl('article', 'card item');
      var gambar = document.createElement('img');
      gambar.src = m.gambar;
      gambar.alt = m.nama;
      gambar.loading = 'lazy';
      var isi = buatEl('div', 'item-body');
      var tombol = buatEl('button', 'btn btn-primary btn-small', 'Pilih Menu');
      tombol.type = 'button';
      tombol.setAttribute('data-pilih', m.id);
      isi.appendChild(buatEl('span', 'tag', m.kategori));
      isi.appendChild(buatEl('h3', '', m.nama));
      isi.appendChild(buatEl('p', '', m.deskripsi));
      isi.appendChild(buatEl('span', 'harga', rupiah(m.harga) + ' / porsi'));
      isi.appendChild(tombol);
      kartu.appendChild(gambar);
      kartu.appendChild(isi);
      wadah.appendChild(kartu);
    });
  }

  function renderPaket() {
    var wadah = document.getElementById('daftar-paket');
    wadah.innerHTML = '';
    daftarPaket.forEach(function (p) {
      var kartu = buatEl('article', 'card item');
      var gambar = document.createElement('img');
      gambar.src = p.gambar;
      gambar.alt = p.nama;
      var isi = buatEl('div', 'item-body');
      var daftarIsi = buatEl('ul');
      p.isi.forEach(function (x) { daftarIsi.appendChild(buatEl('li', '', x)); });
      var tombol = buatEl('button', 'btn btn-accent btn-small', 'Pesan Paket');
      tombol.type = 'button';
      tombol.setAttribute('data-pilih', p.id);
      isi.appendChild(buatEl('h3', '', p.nama));
      isi.appendChild(buatEl('p', '', p.deskripsi));
      isi.appendChild(daftarIsi);
      isi.appendChild(buatEl('span', 'harga', rupiah(p.harga) + ' / porsi'));
      isi.appendChild(tombol);
      kartu.appendChild(gambar);
      kartu.appendChild(isi);
      wadah.appendChild(kartu);
    });
  }

  // Event: pencarian (input) dan filter (change)
  document.getElementById('cari-menu').addEventListener('input', renderMenu);
  document.getElementById('filter-kategori').addEventListener('change', renderMenu);

  // Event: tombol Pilih Menu / Pesan Paket (event delegation)
  $(document).on('click', '[data-pilih]', function () {
    var item = cariItem($(this).data('pilih'));
    $('#pilihan').val(item.id);
    hitungTotal();
    history.pushState(null, '', '#pemesanan');
    tampilHalaman('pemesanan');
    tampilToast(item.nama + ' dipilih. Lengkapi formulir pemesanan.', 'sukses');
  });

  // ---------- 8. FORM PEMESANAN ----------
  var form = document.getElementById('form-pesan');

  // Isi dropdown pilihan: grup Menu dan grup Paket
  function isiPilihanForm() {
    var select = document.getElementById('pilihan');
    var grupMenu = document.createElement('optgroup');
    grupMenu.label = 'Menu';
    var grupPaket = document.createElement('optgroup');
    grupPaket.label = 'Paket';
    daftarMenu.forEach(function (m) { grupMenu.appendChild(buatOpsi(m)); });
    daftarPaket.forEach(function (p) { grupPaket.appendChild(buatOpsi(p)); });
    select.appendChild(grupMenu);
    select.appendChild(grupPaket);
  }
  function buatOpsi(item) {
    var opt = buatEl('option', '', item.nama + ' - ' + rupiah(item.harga));
    opt.value = item.id;
    return opt;
  }

  // Hitung total otomatis = harga per porsi x jumlah porsi
  function hitungTotal() {
    var item = cariItem(document.getElementById('pilihan').value);
    var jumlah = parseInt(document.getElementById('jumlah').value, 10);
    if (isNaN(jumlah) || jumlah < 0) { jumlah = 0; }
    var harga = item ? item.harga : 0;
    $('#sum-nama').text(item ? item.nama : '-');
    $('#sum-harga').text(rupiah(harga));
    $('#sum-jumlah').text(jumlah);
    $('#sum-total').text(rupiah(harga * jumlah));
    return harga * jumlah;
  }
  document.getElementById('pilihan').addEventListener('change', hitungTotal);
  document.getElementById('jumlah').addEventListener('input', hitungTotal);

  // Tanggal tidak boleh sebelum hari ini: atur atribut min
  document.getElementById('tanggal').min = hariIni();

  // Tampilkan / hapus pesan error pada satu field
  function setError(idField, pesan) {
    $('#err-' + idField).text(pesan || '');
    $('#' + idField).closest('.field').toggleClass('invalid', !!pesan);
  }

  // Validasi seluruh form. Mengembalikan true jika semua benar.
  function validasiForm() {
    var v = {
      nama: form.nama.value.trim(),
      wa: form.wa.value.replace(/[\s-]/g, ''),     // buang spasi & strip
      alamat: form.alamat.value.trim(),
      pilihan: form.pilihan.value,
      jumlah: Number(form.jumlah.value),
      tanggal: form.tanggal.value,
      jam: form.jam.value
    };
    var ok = true;
    function cek(field, salah, pesan) {
      setError(field, salah ? pesan : '');
      if (salah) { ok = false; }
    }

    cek('nama', v.nama.length < 3, 'Nama minimal 3 karakter.');
    // Format WA Indonesia: 08xxxxxxxxxx, 628xxxxxxxxxx, atau +628xxxxxxxxxx (10-13 digit setelah 8)
    cek('wa', !/^(\+62|62|0)8[0-9]{8,11}$/.test(v.wa), 'Nomor WhatsApp tidak valid. Contoh: 081234567890.');
    cek('alamat', v.alamat.length < 10, 'Alamat minimal 10 karakter.');
    cek('pilihan', v.pilihan === '', 'Pilih salah satu menu atau paket.');
    cek('jumlah', !Number.isInteger(v.jumlah) || v.jumlah <= 0, 'Jumlah porsi harus bilangan bulat lebih dari 0.');
    if (Number.isInteger(v.jumlah) && v.jumlah > 1000) { cek('jumlah', true, 'Maksimal 1.000 porsi per pesanan.'); }
    cek('tanggal', v.tanggal === '' || v.tanggal < hariIni(),
      v.tanggal === '' ? 'Tanggal pengiriman wajib diisi.' : 'Tanggal tidak boleh sebelum hari ini.');
    // Jika diantar hari ini, jam harus belum lewat
    var salahJam = v.jam === '';
    var pesanJam = 'Jam pengiriman wajib diisi.';
    if (!salahJam && v.tanggal === hariIni()) {
      var sekarang = new Date();
      var jamSekarang = String(sekarang.getHours()).padStart(2, '0') + ':' + String(sekarang.getMinutes()).padStart(2, '0');
      if (v.jam <= jamSekarang) { salahJam = true; pesanJam = 'Jam pengiriman sudah lewat.'; }
    }
    cek('jam', salahJam, pesanJam);
    return ok;
  }

  // Hapus error saat pengguna mulai memperbaiki isian
  $('#form-pesan').on('input change', 'input, select, textarea', function () {
    if (this.id) { setError(this.id, ''); }
  });

  // Event submit
  form.addEventListener('submit', function (e) {
    e.preventDefault();                           // cegah reload halaman
    if (!validasiForm()) {
      tampilToast('Pemesanan gagal. Periksa kolom yang ditandai merah.', 'gagal');
      var pertama = form.querySelector('.invalid input, .invalid select, .invalid textarea');
      if (pertama) { pertama.focus(); }
      return;
    }
    var item = cariItem(form.pilihan.value);
    var jumlah = parseInt(form.jumlah.value, 10);
    var baru = {
      id: 'PSN-' + Date.now(),
      nama: form.nama.value.trim(),
      wa: form.wa.value.trim(),
      alamat: form.alamat.value.trim(),
      itemId: item.id,
      itemNama: item.nama,
      harga: item.harga,
      jumlah: jumlah,
      total: item.harga * jumlah,
      tanggal: form.tanggal.value,
      jam: form.jam.value,
      catatan: form.catatan.value.trim(),
      dibuat: new Date().toISOString()
    };
    pesanan.push(baru);
    simpanPesanan();
    form.reset();
    hitungTotal();
    perbaruiBadge();
    tampilToast('Pesanan berhasil dibuat! Total ' + rupiah(baru.total) + '.', 'sukses');
    history.pushState(null, '', '#pesanan');
    tampilHalaman('pesanan');
  });

  // Tombol reset: bersihkan pesan error dan ringkasan
  document.getElementById('btn-reset').addEventListener('click', function () {
    setTimeout(function () {
      ['nama', 'wa', 'alamat', 'pilihan', 'jumlah', 'tanggal', 'jam'].forEach(function (f) { setError(f, ''); });
      hitungTotal();
    }, 0);
  });

  // ---------- 9. DAFTAR PESANAN (baca, detail, hapus) ----------
  function perbaruiBadge() {
    $('#badge-pesanan').text(pesanan.length);
  }

  function renderPesanan() {
    var wadah = document.getElementById('daftar-pesanan');
    wadah.innerHTML = '';
    $('#kosong-pesanan').prop('hidden', pesanan.length > 0);

    // Pesanan terbaru ditampilkan paling atas
    pesanan.slice().reverse().forEach(function (p) {
      var kartu = buatEl('article', 'card order');
      kartu.setAttribute('data-id', p.id);
      kartu.appendChild(buatEl('h3', '', p.itemNama));
      kartu.appendChild(buatEl('p', '', 'Pemesan: ' + p.nama));
      kartu.appendChild(buatEl('p', '', p.jumlah + ' porsi'));
      kartu.appendChild(buatEl('p', '', 'Antar: ' + formatTanggal(p.tanggal) + ', ' + p.jam));
      kartu.appendChild(buatEl('span', 'harga', 'Total ' + rupiah(p.total)));

      var aksi = buatEl('div', 'order-actions');
      var btnDetail = buatEl('button', 'btn btn-primary btn-small', 'Lihat Detail');
      btnDetail.type = 'button';
      btnDetail.setAttribute('data-detail', p.id);
      var btnHapus = buatEl('button', 'btn btn-danger', 'Hapus');
      btnHapus.type = 'button';
      btnHapus.setAttribute('data-hapus', p.id);
      aksi.appendChild(btnDetail);
      aksi.appendChild(btnHapus);
      kartu.appendChild(aksi);
      wadah.appendChild(kartu);
    });
    perbaruiBadge();
  }

  // Hapus pesanan
  $(document).on('click', '[data-hapus]', function () {
    var id = $(this).attr('data-hapus');
    if (!window.confirm('Hapus pesanan ini?')) { return; }
    pesanan = pesanan.filter(function (p) { return p.id !== id; });
    simpanPesanan();
    var kartu = $(this).closest('.order');
    kartu.fadeOut(300, function () {               // jQuery: animasi lalu hapus elemen
      kartu.remove();                              // DOM: remove()
      renderPesanan();
    });
    tampilToast('Pesanan dihapus.', 'sukses');
  });

  // Lihat detail pesanan di modal
  $(document).on('click', '[data-detail]', function () {
    var id = $(this).attr('data-detail');
    var p = pesanan.filter(function (x) { return x.id === id; })[0];
    if (!p) { return; }
    var baris = [
      ['Kode pesanan', p.id],
      ['Nama', p.nama],
      ['WhatsApp', p.wa],
      ['Alamat', p.alamat],
      ['Menu/paket', p.itemNama],
      ['Harga per porsi', rupiah(p.harga)],
      ['Jumlah porsi', String(p.jumlah)],
      ['Tanggal antar', formatTanggal(p.tanggal)],
      ['Jam antar', p.jam],
      ['Catatan', p.catatan || '-'],
      ['Total harga', rupiah(p.total)]
    ];
    var dl = document.getElementById('modal-isi');
    dl.innerHTML = '';
    baris.forEach(function (b) {
      dl.appendChild(buatEl('dt', '', b[0]));
      dl.appendChild(buatEl('dd', '', b[1]));
    });
    $('#modal').stop(true, true).fadeIn(200);
    document.getElementById('modal-tutup').focus();
  });
  function tutupModal() { $('#modal').fadeOut(200); }
  document.getElementById('modal-tutup').addEventListener('click', tutupModal);
  document.getElementById('modal').addEventListener('click', function (e) {
    if (e.target === this) { tutupModal(); }       // klik area gelap = tutup
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { tutupModal(); }
  });

  // ---------- 10. FAQ: ACCORDION DENGAN slideDown / slideUp ----------
  $('#faq').on('click', '.faq-q', function () {
    var $tombol = $(this);
    var $jawab = $tombol.next('.faq-a');
    var terbuka = $tombol.attr('aria-expanded') === 'true';
    // Tutup yang lain
    $('#faq .faq-q').not($tombol).attr('aria-expanded', 'false').next('.faq-a').slideUp(250);
    $tombol.attr('aria-expanded', !terbuka);
    if (terbuka) { $jawab.slideUp(250); } else { $jawab.slideDown(250); }
  });

  // ---------- 11. INISIALISASI ----------
  perbaruiBadge();
  hitungTotal();
  muatMenu();
  $('.page').hide();                                // sembunyikan semua halaman, lalu tampilkan yang aktif
  tampilHalaman(location.hash.replace('#', '') || 'beranda');
});
