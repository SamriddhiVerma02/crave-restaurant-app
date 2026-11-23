const mongoose = require('mongoose');
const Review = require('../models/Review');
const MenuItem = require('../models/MenuItem');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const recalculateMenuItemStats = async (menuItemId) => {
  const stats = await Review.aggregate([
    { $match: { menuItem: new mongoose.Types.ObjectId(menuItemId) } },
    {
      $group: {
        _id: '$menuItem',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    const averageRating = Math.round(stats[0].averageRating * 10) / 10;
    const reviewCount = stats[0].reviewCount;
    await MenuItem.findByIdAndUpdate(menuItemId, { rating: averageRating });
    return { averageRating, reviewCount };
  }

  await MenuItem.findByIdAndUpdate(menuItemId, { rating: 0 });
  return { averageRating: 0, reviewCount: 0 };
};

const createReview = async (req, res, next) => {
  try {
    const menuItemId = req.body.menuItemId || req.body.menuItem || req.params.menuItemId;
    const { rating, comment, reviewText } = req.body;

    if (!menuItemId || !isValidId(menuItemId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid menu item ID is required',
      });
    }

    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found',
      });
    }

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a whole number between 1 and 5',
      });
    }

    const text = typeof comment === 'string'
      ? comment.trim()
      : typeof reviewText === 'string'
        ? reviewText.trim()
        : '';

    if (!text || text.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Review text must be at least 2 characters',
      });
    }

    if (text.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Review text cannot exceed 1000 characters',
      });
    }

    // Check for existing review by this customer for this dish
    const existingReview = await Review.findOne({
      menuItem: menuItemId,
      customer: req.user._id,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this dish',
      });
    }

    const review = await Review.create({
      menuItem: menuItemId,
      customer: req.user._id,
      customerName: req.user.name || 'Customer',
      rating: numericRating,
      comment: text,
    });

    const stats = await recalculateMenuItemStats(menuItemId);

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review.toSafeObject(req.user._id),
      averageRating: stats.averageRating,
      reviewCount: stats.reviewCount,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this dish',
      });
    }
    return next(error);
  }
};

const getReviewsByMenuItem = async (req, res, next) => {
  try {
    const menuItemId = req.params.menuItemId || req.params.id || req.query.menuItemId;

    if (!menuItemId || !isValidId(menuItemId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid menu item ID is required',
      });
    }

    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found',
      });
    }

    const reviews = await Review.find({ menuItem: menuItemId }).sort({ createdAt: -1 });
    const reviewCount = reviews.length;

    let averageRating = 0;
    if (reviewCount > 0) {
      const sum = reviews.reduce((acc, curr) => acc + curr.rating, 0);
      averageRating = Math.round((sum / reviewCount) * 10) / 10;
    }

    const currentUserId = req.user?._id;
    const safeReviews = reviews.map((r) => r.toSafeObject(currentUserId));
    const userReview = safeReviews.find((r) => r.isOwner) || null;

    return res.status(200).json({
      success: true,
      count: reviewCount,
      reviewCount,
      averageRating,
      data: safeReviews,
      userReview,
    });
  } catch (error) {
    return next(error);
  }
};

const updateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment, reviewText } = req.body;

    if (!id || !isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'A valid review ID is required',
      });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    // Enforce ownership
    if (review.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this review',
      });
    }

    let hasUpdates = false;

    if (rating !== undefined) {
      const numericRating = Number(rating);
      if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be a whole number between 1 and 5',
        });
      }
      review.rating = numericRating;
      hasUpdates = true;
    }

    const rawText = comment !== undefined ? comment : reviewText;
    if (rawText !== undefined) {
      const text = typeof rawText === 'string' ? rawText.trim() : '';
      if (!text || text.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Review text must be at least 2 characters',
        });
      }
      if (text.length > 1000) {
        return res.status(400).json({
          success: false,
          message: 'Review text cannot exceed 1000 characters',
        });
      }
      review.comment = text;
      hasUpdates = true;
    }

    if (!hasUpdates) {
      return res.status(400).json({
        success: false,
        message: 'Please provide rating or review text to update',
      });
    }

    if (req.user.name) {
      review.customerName = req.user.name;
    }

    await review.save();

    const stats = await recalculateMenuItemStats(review.menuItem);

    return res.status(200).json({
      success: true,
      message: 'Review updated successfully',
      data: review.toSafeObject(req.user._id),
      averageRating: stats.averageRating,
      reviewCount: stats.reviewCount,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!id || !isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'A valid review ID is required',
      });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    // Enforce ownership
    if (review.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this review',
      });
    }

    const menuItemId = review.menuItem;
    await Review.findByIdAndDelete(id);

    const stats = await recalculateMenuItemStats(menuItemId);

    return res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
      reviewId: id,
      averageRating: stats.averageRating,
      reviewCount: stats.reviewCount,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createReview,
  getReviewsByMenuItem,
  updateReview,
  deleteReview,
};
