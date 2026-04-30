const express = require('express');
const Furniture = require('../models/Furniture');
const router = express.Router();

function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  req.flash('error', 'Please login to access furniture management.');
  res.redirect('/login');
}

router.get('/', async (req, res) => {
  const furnitures = await Furniture.find({}).sort({ createdAt: -1 });
  res.render('furniture/index', { furnitures });
});

router.get('/new', ensureAuthenticated, (req, res) => {
  res.render('furniture/new');
});

router.post('/', ensureAuthenticated, async (req, res) => {
  try {
    const { furnitureName, price, image } = req.body;
    const furniture = new Furniture({ furnitureName, price, image });
    await furniture.save();
    req.flash('success', 'New furniture added.');
    res.redirect('/furniture');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Unable to add furniture.');
    res.redirect('/furniture/new');
  }
});

router.get('/:id', async (req, res) => {
  const furniture = await Furniture.findById(req.params.id);
  if (!furniture) {
    req.flash('error', 'Furniture item not found.');
    return res.redirect('/furniture');
  }
  res.render('furniture/show', { furniture });
});

router.get('/:id/edit', ensureAuthenticated, async (req, res) => {
  const furniture = await Furniture.findById(req.params.id);
  if (!furniture) {
    req.flash('error', 'Furniture item not found.');
    return res.redirect('/furniture');
  }
  res.render('furniture/edit', { furniture });
});

router.put('/:id', ensureAuthenticated, async (req, res) => {
  try {
    const { price, image } = req.body;
    await Furniture.findByIdAndUpdate(req.params.id, { price, image }, { runValidators: true });
    req.flash('success', 'Furniture updated successfully.');
    res.redirect(`/furniture/${req.params.id}`);
  } catch (error) {
    console.error(error);
    req.flash('error', 'Update failed.');
    res.redirect(`/furniture/${req.params.id}/edit`);
  }
});

router.get('/:id/delete', ensureAuthenticated, async (req, res) => {
  try {
    await Furniture.findByIdAndDelete(req.params.id);
    req.flash('success', 'Furniture item deleted.');
    res.redirect('/furniture');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Delete failed.');
    res.redirect('/furniture');
  }
});

module.exports = router;
