const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
// We would add auth middleware here in a real app

// @route   POST api/products
// @desc    Add a new product (Superemployee)
router.post('/', async (req, res) => {
  const { name, productId, category, quantity, price, addedBy } = req.body;
  try {
    let product = await Product.findOne({ productId });
    if (product) {
        return res.status(400).json({ msg: 'Product with this ID already exists' });
    }

    product = new Product({
      name,
      productId,
      category,
      quantity,
      price,
      addedBy
    });
    await product.save();
    res.json(product);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/products
// @desc    Get all products (Customer, Employee)
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;