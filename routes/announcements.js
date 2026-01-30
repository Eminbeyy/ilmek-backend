const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');

// --- 1. TÜM DUYURULARI GETİR (Read) ---
// En emniyetli hali bu: Hata olsa bile [] döner, frontend çökmez.
router.get('/all', async (req, res) => {
    try {
        // Not: Eğer modelinde 'createdAt' varsa onu kullan, yoksa 'date' ile değiştir.
        const announcements = await Announcement.find().sort({ createdAt: -1 });
        
        if (!announcements || announcements.length === 0) {
            return res.json([]); // Veri yoksa boş liste gönder
        }
        
        res.json(announcements);
    } catch (err) {
        console.error("❌ DUYURU ÇEKME HATASI:", err.message);
        // Hata durumunda 500 dönsek bile gövdede [] gönderiyoruz ki .map() bozulmasın
        res.status(500).json([]); 
    }
});

// --- 2. DUYURU EKLE (Create) ---
router.post('/add', async (req, res) => {
    try {
        const { title, content, category } = req.body; 

        const newAnnouncement = new Announcement({ 
            title, 
            content, 
            category: category || 'Genel' 
        });

        await newAnnouncement.save();
        res.status(201).json({ message: "Duyuru başarıyla kaydedildi!" });
    } catch (err) {
        console.error("❌ DUYURU KAYIT HATASI:", err.message);
        res.status(500).json({ error: "Kayıt hatası: " + err.message });
    }
});

// --- 3. DUYURU SİL (Delete) ---
// URL yapısını admin panelinle uyumlu hale getirdik
router.delete('/delete/:id', async (req, res) => {
    try {
        const deleted = await Announcement.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ error: "Duyuru bulunamadı!" });
        res.json({ message: "Duyuru başarıyla imha edildi!" });
    } catch (err) {
        console.error("❌ SİLME HATASI:", err.message);
        res.status(500).json({ error: "Silme hatası!" });
    }
});

// --- 4. DUYURU GÜNCELLE (Update) ---
router.put('/:id', async (req, res) => {
    try {
        const { title, content, category } = req.body;
        const updated = await Announcement.findByIdAndUpdate(
            req.params.id, 
            { title, content, category }, 
            { new: true }
        );
        res.json({ message: "Duyuru güncellendi!", data: updated });
    } catch (err) {
        res.status(500).json({ error: "Güncelleme hatası!" });
    }
});

module.exports = router;