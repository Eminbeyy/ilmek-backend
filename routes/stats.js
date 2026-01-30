const express = require('express');
const router = express.Router();
const GlobalStats = require('../models/GlobalStats');

// 1. MEVCUT HAVUZ BAKİYESİNİ GETİR
router.get('/pool', async (req, res) => {
    try {
        // İstatistik belgesini bul, yoksa oluştur
        let stats = await GlobalStats.findOne();
        if (!stats) {
            stats = new GlobalStats();
            await stats.save();
        }
        res.json({ total: stats.totalDonation });
    } catch (err) {
        res.status(500).json({ error: "Sunucu hatası" });
    }
});

// 2. HAVUZA PARA EKLE (5 Kuruş)
router.post('/pool/add', async (req, res) => {
    try {
        let stats = await GlobalStats.findOne();
        if (!stats) {
            stats = new GlobalStats();
        }

        // Havuza 0.05 TL ekle
        stats.totalDonation += 0.05;
        stats.lastUpdated = Date.now();
        
        await stats.save();

        res.json({ total: stats.totalDonation, message: "Bağış havuza eklendi." });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Bağış eklenemedi." });
    }
});

module.exports = router;