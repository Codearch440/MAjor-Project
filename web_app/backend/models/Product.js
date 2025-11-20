const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  productId: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  addedBy: { type: String }, // Would be: mongoose.Schema.Types.ObjectId, ref: 'user'
});

module.exports = mongoose.model('product', ProductSchema);