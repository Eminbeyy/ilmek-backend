const mongoose = require('mongoose');

const GlobalStatsSchema = new mongoose.Schema({
    totalDonation: {
        type: Number,
        default: 1240.00 // Başlangıçtaki sahte bakiye (Motivasyon için)
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('GlobalStats', GlobalStatsSchema);