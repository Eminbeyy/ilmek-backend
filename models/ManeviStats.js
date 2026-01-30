const mongoose = require('mongoose');

const ManeviStatsSchema = new mongoose.Schema({
    totalSalavat: {
        type: Number,
        default: 1240500 // Başlangıç motivasyon sayısı
    },
    // Cüzlerin durumu: true (alındı), false (boş)
    // 30 cüz için array (0. index boş, 1-30 arası dolu)
    hatimStatus: {
        type: [Boolean],
        default: new Array(31).fill(false) 
    },
    lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ManeviStats', ManeviStatsSchema);