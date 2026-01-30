const express = require('express');
const router = express.Router();
const ManeviStats = require('../models/ManeviStats');

// 1. VERİLERİ GETİR (Sayfa Açılınca)
router.get('/data', async (req, res) => {
    try {
        let stats = await ManeviStats.findOne();
        if (!stats) {
            stats = new ManeviStats();
            await stats.save();
        }
        res.json({ salavat: stats.totalSalavat, hatim: stats.hatimStatus });
    } catch (err) {
        res.status(500).json({ error: "Sunucu hatası" });
    }
});

// 2. SALAVAT EKLE
router.post('/salavat/add', async (req, res) => {
    try {
        let stats = await ManeviStats.findOne();
        if(!stats) stats = new ManeviStats();

        // Gelen sayı kadar ekle (Genelde 1)
        const count = req.body.count || 1;
        stats.totalSalavat += count;
        
        await stats.save();
        res.json({ success: true, total: stats.totalSalavat });
    } catch (err) {
        res.status(500).json({ error: "Hata" });
    }
});

// 3. CÜZ AL
router.post('/hatim/take', async (req, res) => {
    try {
        const { cuzNo } = req.body; // Hangi cüz? (1-30)
        let stats = await ManeviStats.findOne();
        
        if (stats.hatimStatus[cuzNo]) {
            return res.status(400).json({ error: "Bu cüz zaten alınmış!" });
        }

        stats.hatimStatus[cuzNo] = true; // Cüzü "Alındı" işaretle
        
        // Eğer tüm cüzler alındıysa sıfırla (Yeni Hatim Başlat)
        // 1'den 30'a kadar hepsi true mu?
        const isComplete = stats.hatimStatus.slice(1, 31).every(val => val === true);
        
        if (isComplete) {
            // Hatim bitti, sıfırla
            stats.hatimStatus = new Array(31).fill(false);
            // Belki "Tamamlanan Hatim Sayısı"nı artırabilirsin burada
        }

        stats.markModified('hatimStatus'); // Array değiştiğini Mongoose'a bildir
        await stats.save();

        res.json({ success: true, hatim: stats.hatimStatus, reset: isComplete });
    } catch (err) {
        res.status(500).json({ error: "Hata" });
    }
});

module.exports = router;