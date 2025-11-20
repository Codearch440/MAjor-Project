const express = require('express');
const router = express.Router();
const axios = require('axios');
const Web3 = require('web3');
const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const User = require('../models/User');

// --- Blockchain Config ---
// PASTE YOUR REAL CONTRACT ADDRESS HERE
const CONTRACT_ADDRESS = '0x910609Dddeb2Ab8dB199bB1a79690E009b910E3b'; 
const { abi } = require('../contracts/FraudRecord.json'); 
const web3 = new Web3('http://127.0.0.1:8545'); // Ganache

// PASTE YOUR REAL ACCOUNT ADDRESS HERE
const ADMIN_ACCOUNT = '0xf7E688543163F573a32d101f67d3847D10B5608e';
const fraudContract = new web3.eth.Contract(abi, CONTRACT_ADDRESS);


// @route   POST api/transactions/request
// @desc    Customer places an order request (Step 1)
router.post('/request', async (req, res) => {
  const { productId, customerId, quantity } = req.body;
  try {
    const product = await Product.findOne({ productId });
    if (!product) return res.status(404).json({ msg: 'Product not found' });

    // Create a "Requested" transaction
    const newTransaction = new Transaction({
      orderId: `ORD-${Date.now()}`,
      productId,
      productName: product.name,
      customerId, 
      quantity,
      salePrice: product.price, // Default to original price
      originalPrice: product.price,
      deliveryStatus: 'Requested', // New status
      isFraud: false
    });
    
    await newTransaction.save();
    res.json(newTransaction);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/transactions/sell
// @desc    Employee fulfills the order and System Checks Fraud (Step 2)
router.post('/sell', async (req, res) => {
  const {
      transactionId, // The ID of the request being fulfilled
      employeeId,
      soldQuantity,
      soldPrice,
      soldToCustomerId,
      daysShippingReal,
      daysShippingScheduled,
      benefitPerOrder
  } = req.body;

  try {
    // 1. Fetch the original request
    const transaction = await Transaction.findById(transactionId);
    if (!transaction) return res.status(404).json({ msg: 'Order request not found' });

    // 2. Fetch the product details
    const product = await Product.findOne({ productId: transaction.productId });

    // --- STRICT FRAUD DETECTION LOGIC ---
    let isFraud = false;
    let fraudType = "None";

    // Rule 1: Quantity Mismatch (Selling more than requested)
    if (parseInt(soldQuantity) > transaction.quantity) {
        isFraud = true;
        fraudType = "Quantity Stuffing";
    }
    // Rule 2: Wrong Customer (Selling to someone else)
    else if (soldToCustomerId !== transaction.customerId.toString()) {
        isFraud = true;
        fraudType = "Identity Theft/Wrong Customer";
    }
    // Rule 3: Price Manipulation (Increase by even 1 rupee)
    else if (parseFloat(soldPrice) > product.price) {
        isFraud = true;
        fraudType = "Price Manipulation";
    }
    // Rule 4: Negative Benefit (Loss)
    else if (parseFloat(benefitPerOrder) <= -1) {
        isFraud = true;
        fraudType = "Negative Benefit";
    }
    // Rule 5: Late Delivery
    else if (parseInt(daysShippingReal) > parseInt(daysShippingScheduled)) {
        isFraud = true;
        fraudType = "Delayed Shipment";
    }

    // (Optional) We still call the AI model, but our rules above take priority
    let fraudProb = 0;
    if (!isFraud) {
        try {
            const mlResponse = await axios.post('http://127.0.0.1:5001/predict', {
                days_shipping_real: daysShippingReal,
                days_shipping_scheduled: daysShippingScheduled,
                discount_rate: (product.price - soldPrice) / product.price,
                benefit_per_order: benefitPerOrder,
                product_price: product.price
            });
            if (mlResponse.data.is_fraud) {
                isFraud = true;
                fraudType = "AI Detected Anomaly";
            }
            fraudProb = mlResponse.data.fraud_probability;
        } catch (mlErr) { console.error("ML skipped"); }
    }

    // --- UPDATE DATABASE ---
    transaction.employeeId = employeeId;
    transaction.quantity = soldQuantity; // Update with what was actually sold
    transaction.salePrice = soldPrice;
    transaction.benefitPerOrder = benefitPerOrder;
    transaction.daysShippingReal = daysShippingReal;
    transaction.daysShippingScheduled = daysShippingScheduled;
    transaction.deliveryStatus = isFraud ? 'Suspected Fraud' : (daysShippingReal > daysShippingScheduled ? 'Delayed' : 'Delivered');
    transaction.isFraud = isFraud;
    
    await transaction.save();

    // --- WRITE TO BLOCKCHAIN (ONLY IF FRAUD) ---
    if (isFraud) {
      console.log(`FRAUD DETECTED (${fraudType})! Writing to blockchain...`);
      try {
        await fraudContract.methods.addFraudRecord(
          Date.now(), // Use timestamp as ID for blockchain
          fraudType,
          employeeId.toString(),
          transaction.productId.toString(),
          parseInt(soldPrice)
        ).send({ from: ADMIN_ACCOUNT, gas: 3000000 });
        console.log('Fraud record saved to blockchain.');
      } catch (bcErr) {
        console.error("Blockchain write error:", bcErr.message);
      }
    }

    res.json({ transaction });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/transactions/pending
// @desc    Get all pending requests (For Employee)
router.get('/pending', async (req, res) => {
    try {
      const transactions = await Transaction.find({ deliveryStatus: 'Requested' });
      res.json(transactions);
    } catch (err) {
      res.status(500).send('Server Error');
    }
});

// @route   GET api/transactions/track/:customerId
router.get('/track/:customerId', async (req, res) => {
  try {
    const transactions = await Transaction.find({ customerId: req.params.customerId }).sort({ date: -1 });
    res.json(transactions);
  } catch (err) { res.status(500).send('Server Error'); }
});

// @route   GET api/transactions
router.get('/', async (req, res) => {
    try {
      const transactions = await Transaction.find().sort({ date: -1 });
      res.json(transactions);
    } catch (err) { res.status(500).send('Server Error'); }
});

module.exports = router;