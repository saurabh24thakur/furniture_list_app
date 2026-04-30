const mongoose = require('mongoose');

const furnitureSchema = new mongoose.Schema({
  furnitureName: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
  },
  image: {
    type: String,
    required: true,
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Furniture', furnitureSchema);
