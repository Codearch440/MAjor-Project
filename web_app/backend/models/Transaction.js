const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  orderId: { type: String, required: true },
  productId: { type: String, required: true },
  productName: { type: String },
  customerId: { type: String, required: true }, 
  employeeId: { type: String }, 
  
  quantity: { type: Number, required: true },
  salePrice: { type: Number, required: true },
  originalPrice: { type: Number }, // New field for fraud check
  
  discountRate: { type: Number, default: 0 },
  benefitPerOrder: { type: Number, default: 0 },
  
  daysShippingReal: { type: Number, default: 0 },
  daysShippingScheduled: { type: Number, default: 0 },
  
  deliveryStatus: {
    type: String,
    // We added 'Requested' and 'Suspected Fraud' to this list
    enum: ['Requested', 'Pending', 'In Transit', 'Delivered', 'Delayed', 'Suspected Fraud', 'Cancelled'],
    default: 'Pending',
  },
  
  isFraud: { type: Boolean, default: false },
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('transaction', TransactionSchema);