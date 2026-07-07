const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireLogin } = require('../middleware/auth');
const { getCartWithDetails } = require('./cart');

router.get('/checkout', requireLogin, (req, res) => {
  const items = getCartWithDetails(req.session.user.id);
  if (items.length === 0) {
    req.flash('error', 'Keranjang Anda masih kosong.');
    return res.redirect('/keranjang');
  }
  const total = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  res.render('checkout', { title: 'Checkout', items, total });
});

router.post('/checkout', requireLogin, (req, res) => {
  const { nama_penerima, alamat, telepon, metode_pembayaran } = req.body;
  const items = getCartWithDetails(req.session.user.id);

  if (items.length === 0) {
    req.flash('error', 'Keranjang Anda masih kosong.');
    return res.redirect('/keranjang');
  }
  if (!nama_penerima || !alamat || !telepon) {
    req.flash('error', 'Lengkapi data pengiriman terlebih dahulu.');
    return res.redirect('/checkout');
  }

  // Validasi stok
  for (const item of items) {
    if (item.qty > item.product.stock) {
      req.flash('error', `Stok ${item.product.name} tidak mencukupi (tersisa ${item.product.stock}).`);
      return res.redirect('/keranjang');
    }
  }

  const total = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  const order = db.get('orders').insert({
    user_id: req.session.user.id,
    nama_penerima, alamat, telepon,
    metode_pembayaran: metode_pembayaran || 'Transfer Bank',
    total,
    status: 'Menunggu Konfirmasi',
    created_at: new Date().toISOString()
  }).write();

  items.forEach(item => {
    db.get('order_items').insert({
      order_id: order.id,
      product_id: item.product.id,
      product_name: item.product.name,
      price: item.product.price,
      qty: item.qty
    }).write();

    db.get('products').find({ id: item.product.id }).assign({
      stock: item.product.stock - item.qty
    }).write();
  });

  db.get('cart_items').remove({ user_id: req.session.user.id }).write();

  req.flash('success', `Pesanan #${order.id.slice(0, 8)} berhasil dibuat!`);
  res.redirect('/pesanan/' + order.id);
});

router.get('/pesanan', requireLogin, (req, res) => {
  const orders = db.get('orders').filter({ user_id: req.session.user.id }).sortBy('created_at').reverse().value();
  res.render('orders', { title: 'Riwayat Pesanan', orders });
});

router.get('/pesanan/:id', requireLogin, (req, res) => {
  const order = db.get('orders').find({ id: req.params.id }).value();
  if (!order || (order.user_id !== req.session.user.id && req.session.user.role !== 'admin')) {
    return res.status(404).render('404', { title: 'Pesanan Tidak Ditemukan' });
  }
  const items = db.get('order_items').filter({ order_id: order.id }).value();
  res.render('order_detail', { title: 'Detail Pesanan', order, items });
});

module.exports = router;
