const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');

router.use(requireAdmin);

router.get('/', (req, res) => {
  const products = db.get('products').value();
  const orders = db.get('orders').value();
  const users = db.get('users').value();
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  res.render('admin/dashboard', {
    title: 'Dasbor Admin',
    stats: {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalUsers: users.length,
      revenue,
      lowStock: products.filter(p => p.stock <= 5).length
    },
    recentOrders: db.get('orders').sortBy('created_at').reverse().take(5).value().map(o => ({
      ...o, user: db.get('users').find({ id: o.user_id }).value()
    }))
  });
});

// ---------- KATEGORI ----------
router.get('/kategori', (req, res) => {
  res.render('admin/categories', { title: 'Kelola Kategori', categories: db.get('categories').value() });
});

router.post('/kategori', (req, res) => {
  const { name, icon, desc } = req.body;
  if (!name) { req.flash('error', 'Nama kategori wajib diisi.'); return res.redirect('/admin/kategori'); }
  const id = 'cat-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  db.get('categories').insert({ id, name, icon: icon || '🌱', desc: desc || '' }).write();
  req.flash('success', 'Kategori ditambahkan.');
  res.redirect('/admin/kategori');
});

router.post('/kategori/:id/hapus', (req, res) => {
  const inUse = db.get('products').find({ category_id: req.params.id }).value();
  if (inUse) {
    req.flash('error', 'Kategori masih dipakai produk, tidak bisa dihapus.');
    return res.redirect('/admin/kategori');
  }
  db.get('categories').remove({ id: req.params.id }).write();
  req.flash('success', 'Kategori dihapus.');
  res.redirect('/admin/kategori');
});

// ---------- PRODUK (CRUD) ----------
router.get('/produk', (req, res) => {
  res.render('admin/products', { title: 'Kelola Produk', products: db.get('products').value(), categories: db.get('categories').value() });
});

router.get('/produk/baru', (req, res) => {
  res.render('admin/product_form', { title: 'Tambah Produk', product: null, categories: db.get('categories').value() });
});

router.post('/produk/baru', (req, res) => {
  const { name, category_id, price, stock, emoji, desc } = req.body;
  if (!name || !category_id || !price) {
    req.flash('error', 'Nama, kategori, dan harga wajib diisi.');
    return res.redirect('/admin/produk/baru');
  }
  db.get('products').insert({
    name, category_id,
    price: Number(price), stock: Number(stock) || 0,
    emoji: emoji || '🌿', desc: desc || '',
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36),
    created_at: new Date().toISOString()
  }).write();
  req.flash('success', 'Produk baru ditambahkan.');
  res.redirect('/admin/produk');
});

router.get('/produk/:id/edit', (req, res) => {
  const product = db.get('products').find({ id: req.params.id }).value();
  if (!product) return res.status(404).render('404', { title: 'Produk Tidak Ditemukan' });
  res.render('admin/product_form', { title: 'Edit Produk', product, categories: db.get('categories').value() });
});

router.post('/produk/:id/edit', (req, res) => {
  const { name, category_id, price, stock, emoji, desc } = req.body;
  db.get('products').find({ id: req.params.id }).assign({
    name, category_id, price: Number(price), stock: Number(stock) || 0,
    emoji: emoji || '🌿', desc: desc || ''
  }).write();
  req.flash('success', 'Produk diperbarui.');
  res.redirect('/admin/produk');
});

router.post('/produk/:id/hapus', (req, res) => {
  db.get('products').remove({ id: req.params.id }).write();
  req.flash('success', 'Produk dihapus.');
  res.redirect('/admin/produk');
});

// ---------- PESANAN ----------
router.get('/pesanan', (req, res) => {
  const orders = db.get('orders').sortBy('created_at').reverse().value().map(o => ({
    ...o, user: db.get('users').find({ id: o.user_id }).value()
  }));
  res.render('admin/orders', { title: 'Kelola Pesanan', orders });
});

router.post('/pesanan/:id/status', (req, res) => {
  db.get('orders').find({ id: req.params.id }).assign({ status: req.body.status }).write();
  req.flash('success', 'Status pesanan diperbarui.');
  res.redirect('/admin/pesanan');
});

module.exports = router;
