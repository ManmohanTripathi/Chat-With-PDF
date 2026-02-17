const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  userId: String,
  fileName: String,
  collectionName: String,
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Document', documentSchema);