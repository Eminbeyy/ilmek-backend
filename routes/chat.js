const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');

// 1. SON MESAJLARI GETİR (Son 50 Mesaj)
router.get('/all', async (req, res) => {
    try {
        const messages = await Chat.find().sort({ timestamp: 1 }).limit(50);
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: "Mesajlar yüklenemedi." });
    }
});

// 2. MESAJ GÖNDER
router.post('/send', async (req, res) => {
    try {
        const { sender, text } = req.body;
        const newMessage = new Chat({ sender, text });
        await newMessage.save();
        res.json(newMessage);
    } catch (err) {
        res.status(500).json({ error: "Mesaj gönderilemedi." });
    }
});

module.exports = router;