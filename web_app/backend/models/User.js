const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['Admin', 'Superemployee', 'Employee', 'Customer'],
    required: true,
  },
  // New fields for password recovery
  securityQuestion: { type: String, required: true }, 
  securityAnswer: { type: String, required: true }, // We will hash this for security!
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('user', UserSchema);