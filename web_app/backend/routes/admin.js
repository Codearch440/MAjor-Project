console.log("--- I AM EDITING ADMIN.JS ---");
const express = require('express');
const router = express.Router();
const Web3 = require('web3');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// --- Blockchain Config ---
// !! PASTE YOUR REAL CONTRACT ADDRESS HERE !!
const CONTRACT_ADDRESS = '0x910609Dddeb2Ab8dB199bB1a79690E009b910E3b'; 
const { abi } = require('../contracts/FraudRecord.json'); 
const web3 = new Web3('http://127.0.0.1:8545'); // Ganache

// !! PASTE YOUR REAL ACCOUNT ADDRESS HERE !!
const ADMIN_ACCOUNT = '0xf7E688543163F573a32d101f67d3847D10B5608e';

// Initialize Contract
const fraudContract = new web3.eth.Contract(abi, CONTRACT_ADDRESS);

// @route   GET api/admin/users
// @desc    Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   GET api/admin/fraud-records
// @desc    Get all fraud records directly from the BLOCKCHAIN
router.get('/fraud-records', async (req, res) => {
  try {
    // 1. Get total number of fraud records
    const fraudCount = await fraudContract.methods.getFraudCount().call();
    
    let records = [];
    // 2. Loop through and fetch each record
    for (let i = 0; i < fraudCount; i++) {
      const record = await fraudContract.methods.getFraudRecord(i).call();
      
      // 3. Format the data for the frontend
      records.push({
        orderId: record[0],  // Order ID
        fraudType: record[1], // Reason
        employeeId: record[2], // Who sold it
        productId: record[3], // Item ID
        amount: record[4],   // Sale Price
        timestamp: new Date(record[5] * 1000).toLocaleString(), // Time
      });
    }
    
    // Return most recent first
    res.json(records.reverse()); 
  } catch (err) {
    console.error("Blockchain read error:", err.message);
    res.status(500).json({ msg: 'Error reading from blockchain', error: err.message });
  }
});

// @route   GET api/admin/all-transactions
// @desc    Get all MongoDB transactions (To see AI predictions vs Blockchain)
router.get('/all-transactions', async (req, res) => {
    try {
        const transactions = await Transaction.find().sort({ date: -1 });
        res.json(transactions);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;