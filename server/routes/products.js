const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// public list
router.get('/', productController.getProducts);
// admin all
router.get('/all', protect, authorize('admin'), productController.getAll);
// seller own
router.get('/seller', protect, authorize('seller'), productController.getSellerProducts);
// get single (auth optional)
router.get('/:id', protect, productController.getProduct);

// seller create
router.post('/', protect, authorize('seller'), upload.array('images', 5), productController.createProduct);
// seller edit
router.put('/:id', protect, authorize('seller'), upload.array('images', 5), productController.updateProduct);
// delete (seller or admin)
router.delete('/:id', protect, productController.deleteProduct);

// admin approve
router.post('/:id/approve', protect, authorize('admin'), productController.approveProduct);

module.exports = router;
