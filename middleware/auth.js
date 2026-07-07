// middleware/auth.js
function requireLogin(req, res, next) {
  if (!req.session.user) {
    req.flash('error', 'Silakan masuk terlebih dahulu.');
    return res.redirect('/login?redirect=' + encodeURIComponent(req.originalUrl));
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') {
    req.flash('error', 'Halaman ini khusus admin.');
    return res.redirect('/');
  }
  next();
}

function attachUser(req, res, next) {
  res.locals.currentUser = req.session.user || null;
  res.locals.messages = {
    success: req.flash('success'),
    error: req.flash('error')
  };
  next();
}

module.exports = { requireLogin, requireAdmin, attachUser };
