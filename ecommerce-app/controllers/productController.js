// controllers/productController.js
// Public-facing product browsing: list with search/filter, and details page.

const Product = require('../models/Product');

// GET /products
// Supports query params: ?search=keyword&category=Electronics&minPrice=10&maxPrice=100&sort=price_asc
exports.listProducts = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort } = req.query;
    const filter = {};

    if (search) {
      filter.$text = { $search: search };
    }
    if (category) {
      filter.category = category;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    let query = Product.find(filter);

    switch (sort) {
      case 'price_asc':
        query = query.sort({ price: 1 });
        break;
      case 'price_desc':
        query = query.sort({ price: -1 });
        break;
      case 'newest':
        query = query.sort({ createdAt: -1 });
        break;
      default:
        query = query.sort({ createdAt: -1 });
    }

    const products = await query.exec();
    const categories = await Product.distinct('category');

    res.render('products/list', {
      title: 'Shop Products',
      products,
      categories,
      query: req.query,
    });
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Could not load products.';
    res.redirect('/');
  }
};

// GET /products/:id
exports.showProductDetails = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      req.session.errorMsg = 'Product not found.';
      return res.redirect('/products');
    }

    // Simple "related products" - same category, excluding this item
    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    }).limit(4);

    res.render('products/details', {
      title: product.name,
      product,
      related,
    });
  } catch (err) {
    console.error(err);
    req.session.errorMsg = 'Product not found.';
    res.redirect('/products');
  }
};
