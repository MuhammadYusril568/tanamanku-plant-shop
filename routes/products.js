const express = require('express');
const router = express.Router();
const db = require('../db');

function withRatings(products) {
  return products.map(p => {
    const reviews = db.get('reviews').filter({ product_id: p.id }).value();
    const avg = reviews.length
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length)
      : 0;
    return { ...p, avg_rating: avg, review_count: reviews.length };
  });
}

router.get('/', (req, res) => {
  const { q, category, sort, min_price, max_price } = req.query;
  let products = db.get('products').value();

  if (q) {
    const kw = q.toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(kw) || p.desc.toLowerCase().includes(kw));
  }
  if (category) {
    products = products.filter(p => p.category_id === category);
  }
  if (min_price) products = products.filter(p => p.price >= Number(min_price));
  if (max_price) products = products.filter(p => p.price <= Number(max_price));

  products = withRatings(products);

  if (sort === 'price_asc') products.sort((a, b) => a.price - b.price);
  else if (sort === 'price_desc') products.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') products.sort((a, b) => b.avg_rating - a.avg_rating);
  else products.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const categories = db.get('categories').value();

  res.render('index', {
    title: 'TanamanKu — Jual Tanaman Hias & Herbal',
    products, categories,
    filters: { q: q || '', category: category || '', sort: sort || '', min_price: min_price || '', max_price: max_price || '' }
  });
});

router.get('/produk/:slug', (req, res) => {
  const product = db.get('products').find({ slug: req.params.slug }).value();
  if (!product) return res.status(404).render('404', { title: 'Produk Tidak Ditemukan' });

  const reviews = db.get('reviews').filter({ product_id: product.id }).sortBy('created_at').reverse().value()
    .map(r => {
      const user = db.get('users').find({ id: r.user_id }).value();
      return { ...r, user_name: user ? user.name : 'Pengguna' };
    });
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const category = db.get('categories').find({ id: product.category_id }).value();
  const related = withRatings(
    db.get('products').filter(p => p.category_id === product.category_id && p.id !== product.id).value()
  ).slice(0, 4);

  let myReview = null;
  if (req.session.user) {
    myReview = db.get('reviews').find({ product_id: product.id, user_id: req.session.user.id }).value();
  }

  res.render('product', {
    title: product.name,
    product, category, reviews, avg, related, myReview
  });
});

module.exports = router;
