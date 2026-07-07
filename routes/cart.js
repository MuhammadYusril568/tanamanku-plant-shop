const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireLogin } = require('../middleware/auth');

function getCartWithDetails(userId) {
  const items = db.get('cart_items').filter({ user_id: userId }).value();
  return items.map(item => {
    const product = db.get('products').find({ id: item.product_id }).value();
    return { ...item, product };
  }).filter(i => i.product);
}

router.get('/keranjang', requireLogin, (req, res) => {
  const items = getCartWithDetails(req.session.user.id);
  const total = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  res.render('cart', { title: 'Keranjang Belanja', items, total });
});

router.post('/keranjang/tambah', requireLogin, (req, res) => {
  const { product_id, qty } = req.body;
  const product = db.get('products').find({ id: product_id }).value();
  if (!product) {
    req.flash('error', 'Produk tidak ditemukan.');
    return res.redirect('/');
  }
  const quantity = Math.max(1, parseInt(qty) || 1);
  const existing = db.get('cart_items').find({ user_id: req.session.user.id, product_id }).value();

  if (existing) {
    db.get('cart_items').find({ id: existing.id }).assign({ qty: existing.qty + quantity }).write();
  } else {
    db.get('cart_items').insert({ user_id: req.session.user.id, product_id, qty: quantity }).write();
  }
  req.flash('success', `${product.name} ditambahkan ke keranjang.`);
  res.redirect(req.get('referer') || '/');
});

router.post('/keranjang/update/:id', requireLogin, (req, res) => {
  const qty = Math.max(1, parseInt(req.body.qty) || 1);
  const item = db.get('cart_items').find({ id: req.params.id, user_id: req.session.user.id }).value();
  if (item) db.get('cart_items').find({ id: item.id }).assign({ qty }).write();
  res.redirect('/keranjang');
});

router.post('/keranjang/hapus/:id', requireLogin, (req, res) => {
  db.get('cart_items').remove({ id: req.params.id, user_id: req.session.user.id }).write();
  req.flash('success', 'Item dihapus dari keranjang.');
  res.redirect('/keranjang');
});

module.exports = router;
module.exports.getCartWithDetails = getCartWithDetails;
