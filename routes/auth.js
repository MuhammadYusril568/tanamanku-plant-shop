const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');

router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('register', { title: 'Daftar Akun' });
});

router.post('/register', (req, res) => {
  const { name, email, password, confirm_password } = req.body;

  if (!name || !email || !password) {
    req.flash('error', 'Semua kolom wajib diisi.');
    return res.redirect('/register');
  }
  if (password.length < 6) {
    req.flash('error', 'Password minimal 6 karakter.');
    return res.redirect('/register');
  }
  if (password !== confirm_password) {
    req.flash('error', 'Konfirmasi password tidak cocok.');
    return res.redirect('/register');
  }
  const existing = db.get('users').find({ email: email.toLowerCase().trim() }).value();
  if (existing) {
    req.flash('error', 'Email sudah terdaftar. Silakan masuk.');
    return res.redirect('/login');
  }

  const user = db.get('users').insert({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password: bcrypt.hashSync(password, 10),
    role: 'user',
    created_at: new Date().toISOString()
  }).write();

  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  req.flash('success', `Selamat datang, ${user.name}! Akun berhasil dibuat.`);
  res.redirect('/');
});

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('login', { title: 'Masuk', redirect: req.query.redirect || '/' });
});

router.post('/login', (req, res) => {
  const { email, password, redirect } = req.body;
  const user = db.get('users').find({ email: (email || '').toLowerCase().trim() }).value();

  if (!user || !bcrypt.compareSync(password || '', user.password)) {
    req.flash('error', 'Email atau password salah.');
    return res.redirect('/login');
  }

  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  req.flash('success', `Halo lagi, ${user.name}!`);
  res.redirect(redirect && redirect !== 'undefined' ? redirect : '/');
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
