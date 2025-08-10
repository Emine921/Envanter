// models/Product.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  stock: { type: Number, required: true },
  barcode: { type: String },
  category: { type: String },
  location: { type: String },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Kullanici' },
  createdAt: { type: Date, default: Date.now }
});

// diğer product ile çakışmaması için 
module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
