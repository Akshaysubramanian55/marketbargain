const Product = require('../models/Product');
const priceHistory=require('../models/pricehistory')
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, quantity, category } = req.body;
    const images = (req.files || []).map(f => `/uploads/${f.filename}`);

    // Step 1: Create the product
    const product = await Product.create({
      seller: req.user._id,
      name,
      description,
      price,
      quantity,
      category,
      images,
      approved: false
    });

    // Step 2: Add initial price entry in PriceHistory
  const history=  await priceHistory.create({
      product: product._id,
      name: product.name, // ✅ Save product name here
      prices: [
        {
          amount: price,
          date: new Date()
        }
      ]
    });
    res.status(201).json({
      message: "Product created and price history added successfully.",
      product
    });
  } catch (err) {
    console.error("Error creating product:", err);
    res.status(500).json({ message: err.message });
  }
};

// Edit product (seller owns it)
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Not found' });
    if (product.seller.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    const { name, description, price, quantity, category } = req.body;
    if (req.files && req.files.length) {
      const images = req.files.map(f => `/uploads/${f.filename}`);
      product.images = images;
    }
    product.name = name ?? product.name;
    product.description = description ?? product.description;
    product.price = price ?? product.price;
    product.quantity = quantity ?? product.quantity;
    product.category = category ?? product.category;
    // editing resets approval
    product.approved = false;
    await product.save();
    res.json(product);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Delete product (seller)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Not found' });
    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Forbidden' });
    await product.remove();
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Admin approves product
exports.approveProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Not found' });
    product.approved = true;
    await product.save();
    res.json(product);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Public listing: only approved products
exports.getProducts = async (req, res) => {
  try {
    const q = {};
    if (req.query.category) q.category = req.query.category;
    const products = await Product.find({ approved: true, ...q }).populate('seller','name email');
    res.json(products);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Admin: all products
exports.getAll = async (req, res) => {
  try {
    const products = await Product.find().populate('seller','name email');
    res.json(products);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Seller: own products
exports.getSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id });
    res.json(products);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Get single product (if unapproved only seller or admin can view)
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('seller','name email');
    if (!product) return res.status(404).json({ message: 'Not found' });
    if (!product.approved && req.user?.role !== 'admin' && product.seller._id.toString() !== req.user?._id?.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json(product);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
