const express = require('express');
const passport = require('passport');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const router = express.Router();

router.get('/register', (req, res) => {
  res.render('auth/register');
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, phoneNumber, age, favColor, isBuyer, password, confirmPassword } = req.body;
    if (!name || !phoneNumber || !age || !password || !confirmPassword) {
      req.flash('error', 'Please fill in all required fields.');
      return res.redirect('/register');
    }
    if (password !== confirmPassword) {
      req.flash('error', 'Passwords do not match.');
      return res.redirect('/register');
    }
    const existing = await User.findOne({ phoneNumber });
    if (existing) {
      req.flash('error', 'Phone number already registered.');
      return res.redirect('/register');
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = new User({
      name,
      phoneNumber,
      age,
      favColor,
      isBuyer: isBuyer === 'on',
      password: hashedPassword,
    });
    await user.save();
    req.login(user, err => {
      if (err) return next(err);
      req.flash('success', 'Registration successful.');
      res.redirect('/furniture');
    });
  } catch (error) {
    console.error(error);
    req.flash('error', 'Registration failed.');
    res.redirect('/register');
  }
});

router.get('/login', (req, res) => {
  res.render('auth/login');
});

router.post('/login', passport.authenticate('local', {
  failureRedirect: '/login',
  failureFlash: true,
}), (req, res) => {
  req.flash('success', 'Login successful.');
  res.redirect('/furniture');
});

router.get('/logout', (req, res) => {
  req.logout(() => {
    req.flash('success', 'You have been logged out.');
    res.redirect('/');
  });
});

module.exports = router;
