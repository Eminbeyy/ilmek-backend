const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
const User = require('../models/User'); // EKLENDİ: Admin kontrolü için bu şart!
const jwt = require('jsonwebtoken');

// --- ARA KATMAN: Token Doğrulama (verifyToken) ---
// (Bunu buraya ekledim ki başka dosyadan çekmekle uğraşma, direkt çalışsın)
const verifyToken = (req, res, next) => {
    const authHeader = req.header('Authorization');
    // Token var mı kontrol et
    if (!authHeader) return res.status(401).json({ message: "Erişim reddedildi." });

    const token = authHeader.split(' ')[1]; // "Bearer <token>" kısmını ayır
    if (!token) return res.status(401).json({ message: "Token bulunamadı." });

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified; // Kullanıcı bilgisini isteğe ekle
        next();
    } catch (err) {
        res.status(400).json({ message: "Geçersiz token." });
    }
};

// 1. SON MESAJLARI GETİR (Herkes görebilir)
router.get('/all', async (req, res) => {
    try {
        // En son 50 mesajı getirir
        const messages = await Chat.find().sort({ timestamp: 1 }).limit(50);
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: "Mesajlar yüklenemedi." });
    }
});

// 2. MESAJ GÖNDER (Herkes gönderebilir)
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

// 3. MESAJ SİLME OPERASYONU (Sadece Admin) 🛡️
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        // A) İsteği yapan kişi Admin mi bak?
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({ message: "Kullanıcı bulunamadı." });
        }

        if (user.role !== 'admin') {
            return res.status(403).json({ message: "Yassah hemşerim! Sadece admin silebilir." });
        }

        // B) Mesajı bul ve yok et
        await Chat.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Mesaj tarihe gömüldü." });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Silme işleminde hata oluştu." });
    }
});

// BU SATIR EN SONDA OLMALI
module.exports = router;