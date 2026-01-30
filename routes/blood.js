const express = require('express');
const router = express.Router();
const BloodRequest = require('../models/BloodRequest');
const nodemailer = require('nodemailer');

// --- 1. YENİ KAN İSTEĞİ (KAYIT & OTP ÜRETİMİ) ---
// Adres: POST https://ilmek-backend.onrender.com/api/blood/add
router.post('/add', async (req, res) => {
    try {
        const { patientName, bloodType, hospital, phone } = req.body;

        // Kontrol: Mükerrer aktif ilan engelleme
        const existing = await BloodRequest.findOne({ phone, status: "active" });
        if (existing) return res.status(400).json({ error: "Zaten aktif bir ilanınız var!" });

        const otpCode = Math.floor(1000 + Math.random() * 9000);

        const newRequest = new BloodRequest({ 
            patientName, bloodType, hospital, phone,
            otp: otpCode,
            status: "waiting_otp" 
        });

        await newRequest.save();
        console.log("Üretilen Onay Kodu:", otpCode); // Terminale kodu basar
        res.status(201).json({ otp: otpCode, id: newRequest._id });
    } catch (err) {
        console.error("Kayıt Hatası:", err);
        res.status(500).json({ error: "Sistem hatası: Veritabanına kaydedilemedi." });
    }
});

// --- 2. OTP DOĞRULAMA & YAYINA ALMA & MAİL BİLDİRİMİ ---
// Adres: POST https://ilmek-backend.onrender.com/api/blood/verify
router.post('/verify', async (req, res) => {
    try {
        const { id, code } = req.body;
        const request = await BloodRequest.findById(id);

        if (request && request.otp == code) {
            request.status = "active";
            request.isVerified = true;
            await request.save();

            // --- ADMIN'E MAİL BİLDİRİMİ ---
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
            });

            const mailOptions = {
                from: '"İLMEK Kan Bağış Sistemi" <noreply@ilmek.com>',
                to: process.env.ADMIN_EMAIL,
                subject: "🚨 YENİ KAN BAĞIŞ İSTEĞİ GELDİ!",
                html: `
                    <div style="font-family: sans-serif; border: 1px solid #eee; padding: 20px;">
                        <h2 style="color: #FF3B30;">Yeni Kan İhtiyacı Bildirildi</h2>
                        <p><b>Hasta:</b> ${request.patientName}</p>
                        <p><b>Kan Grubu:</b> ${request.bloodType}</p>
                        <p><b>Hastane:</b> ${request.hospital}</p>
                        <p><b>Telefon:</b> ${request.phone}</p>
                        <hr>
                        <p style="color: #888;">Bu ilan onaylandı ve şu an yayındadır.</p>
                    </div>
                `
            };

            // Mail gönderimini arka planda yap, hata olsa bile kullanıcıya "onaylandı" de
            transporter.sendMail(mailOptions).catch(e => console.error("Mail bildirim hatası:", e));

            res.json({ message: "İlan başarıyla onaylandı ve yayına alındı!" });
        } else {
            res.status(400).json({ error: "Onay kodu hatalı!" });
        }
    } catch (err) {
        console.error("Doğrulama Hatası:", err);
        res.status(500).json({ error: "Doğrulama sırasında teknik bir hata oluştu!" });
    }
});

// --- 3. AKTİF İLANLARI GETİR ---
// Adres: GET https://ilmek-backend.onrender.com/api/blood/active
router.get('/active', async (req, res) => {
    try {
        const data = await BloodRequest.find({ status: "active" }).sort({ date: -1 });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: "Liste çekme hatası!" });
    }
});

// --- 4. İHTİYAÇ KARŞILANDI (ÇÖZÜLDÜ) ---
// Adres: PUT https://ilmek-backend.onrender.com/api/blood/complete/:id
router.put('/complete/:id', async (req, res) => {
    try {
        await BloodRequest.findByIdAndUpdate(req.params.id, { status: "completed" });
        res.json({ message: "İlan başarıyla kapatıldı." });
    } catch (err) {
        res.status(500).json({ error: "Güncelleme hatası!" });
    }
});

module.exports = router;