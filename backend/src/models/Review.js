const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: [true, 'Menu item ID is required'],
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer ID is required'],
      index: true,
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be an integer between 1 and 5',
      },
    },
    comment: {
      type: String,
      required: [true, 'Review text is required'],
      trim: true,
      minlength: [2, 'Review text must be at least 2 characters'],
      maxlength: [1000, 'Review text cannot exceed 1000 characters'],
    },
  },
  { timestamps: true }
);

// Prevent duplicate reviews by the same customer for the same dish
reviewSchema.index({ menuItem: 1, customer: 1 }, { unique: true });

reviewSchema.methods.toSafeObject = function toSafeObject(currentUserId = null) {
  const customerId = this.customer?._id || this.customer;
  const isOwner = Boolean(
    currentUserId && customerId && customerId.toString() === currentUserId.toString()
  );

  return {
    id: this._id,
    menuItem: this.menuItem,
    customer: customerId,
    customerName: this.customerName || this.customer?.name || 'Anonymous',
    rating: this.rating,
    comment: this.comment,
    reviewText: this.comment,
    isOwner,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model('Review', reviewSchema);
