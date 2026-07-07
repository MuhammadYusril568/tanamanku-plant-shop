// server.js — entry point aplikasi TanamanKu
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
const { attachUser } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: 'tanamanku-rahasia-uas-2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 8 } // 8 jam
}));
app.use(flash());
app.use(attachUser);

// Hitung jumlah item keranjang untuk badge di navbar
const db = require('./db');
app.use((req, res, next) => {
  if (req.session.user) {
    const items = db.get('cart_items').filter({ user_id: req.session.user.id }).value();
    res.locals.cartCount = items.reduce((s, i) => s + i.qty, 0);
  } else {
    res.locals.cartCount = 0;
  }
  next();
});

// ---------- ROUTES ----------
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/products'));
app.use('/', require('./routes/cart'));
app.use('/', require('./routes/orders'));
app.use('/', require('./routes/reviews'));
app.use('/admin', require('./routes/admin'));

// 404
app.use((req, res) => {
  res.status(404).render('404', { title: 'Halaman Tidak Ditemukan' });
});

app.listen(PORT, () => {
  console.log(`🌱 TanamanKu berjalan di http://localhost:${PORT}`);
});
