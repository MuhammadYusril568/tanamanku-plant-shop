const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireLogin } = require('../middleware/auth');

router.post('/produk/:slug/ulasan', requireLogin, (req, res) => {
  const product = db.get('products').find({ slug: req.params.slug }).value();
  if (!product) return res.status(404).render('404', { title: 'Produk Tidak Ditemukan' });

  const rating = Math.min(5, Math.max(1, parseInt(req.body.rating) || 5));
  const comment = (req.body.comment || '').trim().slice(0, 500);

  const existing = db.get('reviews').find({ product_id: product.id, user_id: req.session.user.id }).value();
  if (existing) {
    db.get('reviews').find({ id: existing.id }).assign({ rating, comment, created_at: new Date().toISOString() }).write();
    req.flash('success', 'Ulasan Anda diperbarui. Terima kasih!');
  } else {
    db.get('reviews').insert({
      product_id: product.id,
      user_id: req.session.user.id,
      rating, comment,
      created_at: new Date().toISOString()
    }).write();
    req.flash('success', 'Terima kasih atas ulasan Anda!');
  }
  res.redirect('/produk/' + product.slug);
});

module.exports = router;
