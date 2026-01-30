const mongoose = require('mongoose');

// Şema tanımlanırken sadece bir kez tanımlanmalı
const BloodRequestSchema = new mongoose.Schema({
    patientName: { type: String, required: true },
    bloodType: { type: String, required: true },
    hospital: { type: String, required: true },
    // Testlerde kolaylık olması için unique:true kaldırıldı
    phone: { type: String, required: true }, 
    city: { type: String, default: "Diyarbakır" },
    otp: { type: Number }, // Onay kodu için şart
    isVerified: { type: Boolean, default: false },
    // Varsayılan durum waiting_otp olmalı ki onaylanmadan admin panelde görünmesin
    status: { type: String, default: "waiting_otp" }, 
    date: { type: Date, default: Date.now }
});

// Modeli ihraç ediyoruz
module.exports = mongoose.model('BloodRequest', BloodRequestSchema);