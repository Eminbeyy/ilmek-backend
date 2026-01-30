const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

// --- 1. MESAJ GÖNDERME (rektorluk.html için) ---
// Adres: POST https://ilmek-backend.onrender.com/api/messages/send
router.post('/send', async (req, res) => {
    try {
        const { senderName, subject, content } = req.body;
        
        const newMessage = new Message({ 
            senderName: senderName || 'Anonim', 
            subject, 
            content 
        });

        await newMessage.save();
        res.status(201).json({ message: "Dilekçeniz başarıyla iletildi!" });
    } catch (err) {
        console.error("❌ Mesaj Gönderme Hatası:", err.message);
        res.status(500).json({ error: "Mesaj gönderilemedi!" });
    }
});

// --- 2. TÜM MESAJLARI GETİR (admin.html için) ---
// Adres: GET https://ilmek-backend.onrender.com/api/messages/all
router.get('/all', async (req, res) => {
    try {
        // Not: Modelinde 'date' yoksa 'createdAt' ile değiştir.
        const messages = await Message.find().sort({ date: -1 });
        res.json(messages);
    } catch (err) {
        console.error("❌ Mesaj Listeleme Hatası:", err.message);
        res.status(500).json({ error: "Mesajlar çekilemedi!" });
    }
});

// --- 3. ŞİKAYET SİLME (admin.html için) ---
// Adres: DELETE https://ilmek-backend.onrender.com/api/messages/delete/:id
router.delete('/delete/:id', async (req, res) => {
    try {
        const deletedMessage = await Message.findByIdAndDelete(req.params.id);
        
        if (!deletedMessage) {
            return res.status(404).json({ error: "Mesaj zaten silinmiş veya bulunamadı." });
        }
        
        res.json({ message: "Şikayet başarıyla arşivden silindi." });
    } catch (err) {
        console.error("❌ MESAJ SİLME HATASI:", err.message);
        res.status(500).json({ error: "Sunucu hatası: Mesaj silinemedi." });
    }
});

module.exports = router;