// models/Product.js
// Mongoose schema/model for Products, managed by the admin panel
// and displayed/searched/filtered on the storefront.

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    image: {
      type: String, // path to uploaded image, e.g. /uploads/products/xyz.jpg
      default: '/images/placeholder.svg',
    },
  },
  { timestamps: true }
);

// Text index enables $text search across name/description/category
productSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
