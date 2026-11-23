const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const getMenu = async (req, res, next) => {
  try {
    const filter = { isAvailable: true };

    if (req.query.category) {
      filter.category = new RegExp(`^${req.query.category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    const dishes = await MenuItem.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: dishes.length, data: dishes });
  } catch (error) {
    next(error);
  }
};

const getMenuItem = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid dish ID' });
    }

    const dish = await MenuItem.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ success: false, message: 'Dish not found' });
    }

    res.status(200).json({ success: true, data: dish });
  } catch (error) {
    next(error);
  }
};

const createMenuItem = async (req, res, next) => {
  try {
    const dish = await MenuItem.create(req.body);
    res.status(201).json({ success: true, data: dish });
  } catch (error) {
    next(error);
  }
};

const updateMenuItem = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid dish ID' });
    }

    const dish = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!dish) {
      return res.status(404).json({ success: false, message: 'Dish not found' });
    }

    res.status(200).json({ success: true, data: dish });
  } catch (error) {
    next(error);
  }
};

const deleteMenuItem = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid dish ID' });
    }

    const dish = await MenuItem.findByIdAndDelete(req.params.id);
    if (!dish) {
      return res.status(404).json({ success: false, message: 'Dish not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Dish deleted successfully',
      data: dish,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMenu,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
