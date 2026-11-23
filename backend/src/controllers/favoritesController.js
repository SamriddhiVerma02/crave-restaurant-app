const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');

const getFavorites = async (req, res, next) => {
  try {
    await req.user.populate({ path: 'favorites' });

    return res.status(200).json({
      success: true,
      count: req.user.favorites.length,
      data: req.user.favorites,
    });
  } catch (error) {
    return next(error);
  }
};

const addFavorite = async (req, res, next) => {
  try {
    const { menuItemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(menuItemId)) {
      return res.status(400).json({ success: false, message: 'Invalid menu item ID' });
    }

    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    const alreadySaved = req.user.favorites.some(
      (favoriteId) => favoriteId.toString() === menuItemId
    );

    if (!alreadySaved) {
      req.user.favorites.push(menuItem._id);
      await req.user.save();
    }

    return res.status(alreadySaved ? 200 : 201).json({
      success: true,
      duplicate: alreadySaved,
      message: alreadySaved ? 'Menu item is already in favorites' : 'Menu item added to favorites',
      menuItemId,
    });
  } catch (error) {
    return next(error);
  }
};

const removeFavorite = async (req, res, next) => {
  try {
    const { menuItemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(menuItemId)) {
      return res.status(400).json({ success: false, message: 'Invalid menu item ID' });
    }

    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    const beforeCount = req.user.favorites.length;
    req.user.favorites = req.user.favorites.filter(
      (favoriteId) => favoriteId.toString() !== menuItemId
    );

    const removed = req.user.favorites.length !== beforeCount;
    if (removed) {
      await req.user.save();
    }

    return res.status(200).json({
      success: true,
      removed,
      message: 'Favorite removed',
      menuItemId,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getFavorites, addFavorite, removeFavorite };
