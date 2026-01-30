const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    // --- KİMLİK BİLGİLERİ ---
    fullName: { type: String, required: true },
    // sparse: true sayesinde kullanıcı adı boş olsa bile benzersizlik hatası vermez
    username: { type: String, unique: true, sparse: true }, 
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    // --- İLETİŞİM & BİLDİRİM ---
    // WhatsApp/SMS için 05xx... formatı
    phone: { type: String, required: true }, 
    otp: { type: Number }, 
    
    // --- YETKİLENDİRME ---
    role: { type: String, default: 'student' }, 
    token: { type: String }, 
    
    // --- ANALİZ & LOGLAR ---
    lastLogin: { type: Date },
    loginHistory: [{ type: Date }], 
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);