const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    senderName: { type: String, default: 'Anonim' },
    subject: { type: String, required: true },
    content: { type: String, required: true },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Message', MessageSchema);