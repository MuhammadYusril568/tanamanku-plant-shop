# 🌿 TanamanKu — Aplikasi Jual Tanaman Online

Aplikasi web full-stack untuk jual-beli tanaman hias, bunga, kaktus/sukulen, buah dalam pot, dan herbal. Dibuat dengan **Node.js + Express + EJS**, database **lowdb (JSON file, embedded)**.

## ✨ Fitur

- **Autentikasi**: Registrasi & login (password di-hash dengan bcrypt), sesi login, proteksi halaman (customer vs admin)
- **Katalog produk**: Pencarian, filter kategori & rentang harga, pengurutan (terbaru/harga/rating)
- **Keranjang & Checkout**: Tambah/ubah/hapus item, form pengiriman, validasi stok, riwayat pesanan
- **Rating & Ulasan**: Setiap pengguna login bisa memberi rating bintang + komentar per produk
- **Admin Panel (CRUD)**: Kelola produk, kelola kategori, kelola status pesanan, dasbor statistik (total produk, pesanan, pengguna, pendapatan, stok menipis)
- **Manajemen stok otomatis**: Stok berkurang saat pesanan dibuat, validasi jika stok tidak cukup

## 🗂️ Struktur Proyek

```
plant-shop/
├── server.js              # Entry point
├── db.js                  # Database (lowdb) + seed data
├── middleware/auth.js      # requireLogin, requireAdmin
├── routes/
│   ├── auth.js            # Register, login, logout
│   ├── products.js        # Katalog & detail produk
│   ├── cart.js            # Keranjang
│   ├── orders.js          # Checkout & riwayat pesanan
│   ├── reviews.js         # Rating & ulasan
│   └── admin.js           # Panel admin (CRUD)
├── views/                 # Template EJS
└── public/css/style.css   # Styling
```

## 🚀 Cara Menjalankan

1. Pastikan **Node.js** (versi 18+) sudah terpasang di komputer Anda.
2. Buka terminal di folder ini, lalu jalankan:
   ```bash
   npm install
   npm start
   ```
3. Buka browser ke **http://localhost:3000**
4. Folder `data/` beserta file `data/db.json` akan dibuat otomatis oleh aplikasi saat pertama kali dijalankan, lalu diisi data contoh (20 produk, 5 kategori, 1 admin).

## 🔑 Akun Demo

| Peran | Email | Password |
|---|---|---|
| Admin | admin@tanamanku.id | admin123 |
| Pengguna | budi@example.com | user1234 |

Atau daftar akun baru sendiri lewat halaman **Daftar**.

## 🛠️ Database

Proyek ini memakai **lowdb** (database JSON berbasis file, disimpan di `data/db.json`) alih-alih SQLite, karena SQLite/`better-sqlite3` butuh kompilasi native yang kadang gagal di beberapa environment sandbox/CI tanpa akses internet penuh. lowdb tetap merupakan database embedded sungguhan dengan API query (find, filter, insert, assign, remove) — bukan sekadar variabel in-memory — dan datanya persisten antar-restart server.

> Jika untuk keperluan tugas Anda **wajib** memakai SQLite/MySQL/PostgreSQL, struktur kode ini (tabel: `users`, `categories`, `products`, `reviews`, `cart_items`, `orders`, `order_items`) sudah dirancang relasional sehingga mudah dipindahkan — tinggal ganti `db.js` dengan koneksi SQLite/Sequelize/Prisma memakai skema yang sama.

## 🌐 Deploy (opsional, nilai tambah UAS)

Bisa langsung di-deploy ke **Railway** atau **Render**:
1. Push folder ini ke repository GitHub.
2. Hubungkan repo ke Railway/Render, set start command `npm start`.
3. Pastikan folder `data/` writable (Railway & Render mendukung ini secara default untuk file-based storage sederhana).

## 📄 Skema Database (ERD ringkas)

```
users (id, name, email, password, role, created_at)
categories (id, name, icon, desc)
products (id, name, slug, category_id → categories.id, price, stock, emoji, desc, created_at)
reviews (id, product_id → products.id, user_id → users.id, rating, comment, created_at)
cart_items (id, user_id → users.id, product_id → products.id, qty)
orders (id, user_id → users.id, nama_penerima, alamat, telepon, metode_pembayaran, total, status, created_at)
order_items (id, order_id → orders.id, product_id, product_name, price, qty)
```
