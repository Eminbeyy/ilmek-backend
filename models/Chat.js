const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema({
    sender: { type: String, required: true }, // Gönderen Adı
    text: { type: String, required: true },   // Mesaj
    timestamp: { type: Date, default: Date.now } // Zaman
});

module.exports = mongoose.model('Chat', ChatSchema);