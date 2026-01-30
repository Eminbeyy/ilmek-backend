const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

// --- 1. PROFİL BİLGİLERİNİ GETİR (me) ---
router.get('/me', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: "Token bulunamadı!" });

        const token = authHeader.split(' ')[1];
        
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET || 'gizli_anahtar_123');
        } catch (e) {
            return res.status(401).json({ error: "Geçersiz veya süresi dolmuş token." });
        }
        
        const user = await User.findById(decoded.id).select('-password');
        
        if (!user) return res.status(404).json({ error: "Kullanıcı bulunamadı!" });
        
        // HATA ÇÖZÜCÜ: Username yoksa email'den üret
        const safeUsername = user.username || user.email.split('@')[0];

        res.json({
            ...user.toObject(),
            username: safeUsername
        });

    } catch (err) {
        console.error("❌ Profil Getirme Hatası:", err.message);
        res.status(500).json({ error: "Sunucu hatası." });
    }
});

// --- 2. KAYIT OLMA ---
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, phone, password } = req.body;
        
        if(!email || !password || !fullName) {
            return res.status(400).json({ error: "Lütfen tüm alanları doldurun." });
        }

        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ error: "Bu e-posta zaten kullanımda!" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const generatedUsername = email.split('@')[0];

        const newUser = new User({
            fullName,
            email,
            phone,
            password: hashedPassword,
            username: generatedUsername,
            loginHistory: [] 
        });

        await newUser.save();
        res.status(201).json({ message: "Hesabınız başarıyla oluşturuldu!" });
    } catch (err) {
        console.error("❌ Kayıt Hatası:", err.message);
        res.status(500).json({ error: "Kayıt sırasında hata oluştu: " + err.message });
    }
});

// --- 3. GİRİŞ YAPMA (LOGIN) ---
router.post('/login', async (req, res) => {
    try {
        const { identifier, password } = req.body;

        console.log("🔍 Giriş İsteği:", identifier); 

        const user = await User.findOne({ 
            $or: [
                { email: identifier }, 
                { phone: identifier }, 
                { username: identifier }
            ] 
        });

        if (!user) {
            console.log("❌ Kullanıcı bulunamadı.");
            return res.status(404).json({ error: "Kullanıcı bulunamadı!" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log("❌ Şifre hatalı.");
            return res.status(400).json({ error: "Hatalı şifre!" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role }, 
            process.env.JWT_SECRET || 'gizli_anahtar_123', 
            { expiresIn: '7d' }
        );
        
        // HATA ÇÖZÜCÜ: loginHistory yoksa oluştur
        user.lastLogin = Date.now();
        if (!user.loginHistory) user.loginHistory = []; 
        user.loginHistory.push(Date.now());
        
        await user.save();

        // HATA ÇÖZÜCÜ: Username yoksa fallback yap
        const safeUsername = user.username || user.email.split('@')[0];

        console.log("✅ Giriş Başarılı:", user.fullName);

        res.json({ 
            token, 
            fullName: user.fullName, 
            role: user.role,
            username: safeUsername 
        });

    } catch (err) {
        console.error("💥 KRİTİK GİRİŞ HATASI:", err);
        res.status(500).json({ error: "Sunucu hatası: " + err.message });
    }
});

// --- 4. OTP İSTEĞİ ---
router.post('/login-request', async (req, res) => {
    try {
        const { email } = req.body;
        const otpCode = Math.floor(100000 + Math.random() * 900000);

        let user = await User.findOneAndUpdate(
            { email },
            { otp: otpCode },
            { upsert: false, new: true }
        );

        if (!user) return res.status(404).json({ error: "Kullanıcı bulunamadı!" });

        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.log("⚠️ Mail ayarları eksik. OTP Konsola yazılıyor:", otpCode);
            return res.json({ message: "Mail ayarları yapılmamış. Konsola bakınız. (Dev Mode)" });
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
        });

        await transporter.sendMail({
            from: '"İLMEK Güvenlik" <noreply@ilmek.com>',
            to: email,
            subject: "Giriş Kodu",
            text: `Kodunuz: ${otpCode}`
        });

        res.json({ message: "Kod gönderildi." });
    } catch (err) {
        console.error("❌ OTP Hatası:", err.message);
        res.status(500).json({ error: "Hata oluştu." });
    }
});

// --- 5. OTP DOĞRULAMA ---
router.post('/login-verify', async (req, res) => {
    try {
        const { email, code } = req.body;
        const user = await User.findOne({ email, otp: code });

        if (!user) return res.status(400).json({ error: "Hatalı kod." });

        const token = jwt.sign(
            { id: user._id, role: user.role }, 
            process.env.JWT_SECRET || 'gizli_anahtar_123',
            { expiresIn: '7d' }
        );
        
        user.otp = null;
        user.lastLogin = Date.now();
        if (!user.loginHistory) user.loginHistory = [];
        user.loginHistory.push(Date.now());
        await user.save();

        const safeUsername = user.username || user.email.split('@')[0];

        res.json({ 
            token, 
            fullName: user.fullName, 
            role: user.role,
            username: safeUsername 
        });

    } catch (err) {
        console.error("❌ Doğrulama Hatası:", err.message);
        res.status(500).json({ error: "Hata oluştu." });
    }
});

module.exports = router;