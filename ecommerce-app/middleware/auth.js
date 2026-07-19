// middleware/auth.js
// Authentication/authorization guards based on express-session.
// req.session.user is set on login and holds a small safe subset of the user doc.

// Allow only logged-in users
exports.isAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  req.session.errorMsg = 'Please log in to continue.';
  return res.redirect('/auth/login');
};

// Allow only logged-in users who are NOT admins from re-registering, etc. (optional use)
exports.isGuest = (req, res, next) => {
  if (req.session && req.session.user) {
    return res.redirect('/');
  }
  return next();
};

// Allow only admins
exports.isAdmin = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === 'admin') {
    return next();
  }
  req.session.errorMsg = 'Admin access only.';
  return res.redirect('/');
};

// Makes the logged-in user (or null) and flash-style messages available
// in every EJS view without repeating res.render(..., { user: ... }) everywhere.
exports.setLocals = (req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.successMsg = req.session.successMsg || null;
  res.locals.errorMsg = req.session.errorMsg || null;
  delete req.session.successMsg;
  delete req.session.errorMsg;
  next();
};
