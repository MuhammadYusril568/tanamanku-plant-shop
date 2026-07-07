// db.js — lapisan database (lowdb, file JSON di data/db.json)
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const lodashId = require('lodash-id');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// Pastikan folder data/ ada. Folder kosong tidak ikut ter-commit ke git,
// jadi setelah git clone folder ini bisa saja tidak ada — dibuat otomatis di sini
// supaya aplikasi tidak crash saat pertama kali dijalankan di lingkungan baru.
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const adapter = new FileSync(path.join(dataDir, 'db.json'));
const db = low(adapter);
db._.mixin(lodashId);

db.defaults({
  users: [],
  categories: [],
  products: [],
  reviews: [],
  cart_items: [],
  orders: [],
  order_items: []
}).write();

// ---------- SEED DATA (hanya jika kosong) ----------
if (db.get('categories').size().value() === 0) {
  const categories = [
    { id: 'cat-daun', name: 'Tanaman Hias Daun', icon: '🌿', desc: 'Dedaunan rimbun untuk mempercantik ruangan.' },
    { id: 'cat-bunga', name: 'Tanaman Hias Bunga', icon: '🌷', desc: 'Warna-warni bunga untuk taman & teras.' },
    { id: 'cat-kaktus', name: 'Kaktus & Sukulen', icon: '🌵', desc: 'Perawatan minim, cocok untuk pemula.' },
    { id: 'cat-buah', name: 'Tanaman Buah dalam Pot', icon: '🍋', desc: 'Panen buah segar dari rumah sendiri.' },
    { id: 'cat-herbal', name: 'Tanaman Herbal & Dapur', icon: '🌱', desc: 'Rempah dan bumbu dapur alami.' }
  ];
  db.set('categories', categories).write();

  const products = [
    { name: 'Monstera Deliciosa', category_id: 'cat-daun', price: 185000, stock: 24, emoji: '🌿', desc: 'Daun berlubang khas, ikon tanaman hias modern. Cocok untuk sudut ruangan bercahaya tidak langsung.' },
    { name: 'Calathea Orbifolia', category_id: 'cat-daun', price: 145000, stock: 15, emoji: '🍃', desc: 'Daun bergaris perak elegan, menyukai kelembapan tinggi.' },
    { name: 'Philodendron Brasil', category_id: 'cat-daun', price: 95000, stock: 30, emoji: '🌿', desc: 'Daun hijau-kuning menjalar, mudah dirawat & cepat tumbuh.' },
    { name: 'Sirih Gading (Pothos)', category_id: 'cat-daun', price: 45000, stock: 50, emoji: '🍀', desc: 'Tanaman gantung populer, sangat toleran terhadap minim cahaya.' },
    { name: 'Anggrek Bulan Putih', category_id: 'cat-bunga', price: 120000, stock: 20, emoji: '🌸', desc: 'Bunga anggrek klasik tahan lama, cocok untuk hadiah.' },
    { name: 'Melati Putih', category_id: 'cat-bunga', price: 55000, stock: 35, emoji: '🌼', desc: 'Wangi khas melati, cocok ditanam di taman rumah.' },
    { name: 'Bougenville Mini', category_id: 'cat-bunga', price: 65000, stock: 28, emoji: '🌺', desc: 'Bunga kertas warna-warni, tahan panas & minim perawatan.' },
    { name: 'Kembang Sepatu Merah', category_id: 'cat-bunga', price: 60000, stock: 22, emoji: '🌺', desc: 'Bunga besar mencolok, menarik kupu-kupu & burung.' },
    { name: 'Kaktus Koboi (Cereus)', category_id: 'cat-kaktus', price: 75000, stock: 18, emoji: '🌵', desc: 'Bentuk unik menjulang, sangat cocok untuk pemula.' },
    { name: 'Sukulen Echeveria Mix', category_id: 'cat-kaktus', price: 35000, stock: 60, emoji: '🪴', desc: 'Paket sukulen mungil beraneka warna dalam pot kecil.' },
    { name: 'Kaktus Bulat Golden Barrel', category_id: 'cat-kaktus', price: 85000, stock: 14, emoji: '🌵', desc: 'Bentuk bulat berduri emas, tahan kekeringan ekstrem.' },
    { name: 'Lidah Buaya (Aloe Vera)', category_id: 'cat-kaktus', price: 40000, stock: 40, emoji: '🌱', desc: 'Selain hias, gel-nya bermanfaat untuk perawatan kulit.' },
    { name: 'Jeruk Limau Dalam Pot', category_id: 'cat-buah', price: 150000, stock: 12, emoji: '🍋', desc: 'Tanaman jeruk kecil, mulai berbuah dalam 1 tahun.' },
    { name: 'Tomat Cherry Pot', category_id: 'cat-buah', price: 35000, stock: 45, emoji: '🍅', desc: 'Mudah ditanam di teras, berbuah lebat & manis.' },
    { name: 'Stroberi Pot Gantung', category_id: 'cat-buah', price: 45000, stock: 25, emoji: '🍓', desc: 'Cocok untuk lahan sempit, berbuah dalam beberapa bulan.' },
    { name: 'Cabai Rawit Pot', category_id: 'cat-buah', price: 25000, stock: 55, emoji: '🌶️', desc: 'Pedas segar hasil panen sendiri, cepat berbuah.' },
    { name: 'Daun Mint Segar', category_id: 'cat-herbal', price: 20000, stock: 60, emoji: '🌱', desc: 'Aromatik, cocok untuk minuman & masakan.' },
    { name: 'Rosemary Pot', category_id: 'cat-herbal', price: 30000, stock: 33, emoji: '🌿', desc: 'Herbal wangi khas Mediterania, tahan kering.' },
    { name: 'Kemangi (Basil) Pot', category_id: 'cat-herbal', price: 18000, stock: 70, emoji: '🌿', desc: 'Pelengkap lalapan & masakan, tumbuh cepat.' },
    { name: 'Serai Dapur Pot', category_id: 'cat-herbal', price: 22000, stock: 48, emoji: '🌾', desc: 'Bumbu wajib dapur Indonesia, mudah diperbanyak.' }
  ];
  products.forEach(p => {
    db.get('products').insert({
      ...p,
      slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      created_at: new Date().toISOString()
    }).write();
  });

  // Akun default: 1 admin, 1 customer contoh
  db.get('users').insert({
    name: 'Admin Toko',
    email: 'admin@tanamanku.id',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    created_at: new Date().toISOString()
  }).write();

  db.get('users').insert({
    name: 'Budi Santoso',
    email: 'budi@example.com',
    password: bcrypt.hashSync('user1234', 10),
    role: 'user',
    created_at: new Date().toISOString()
  }).write();
}

module.exports = db;
