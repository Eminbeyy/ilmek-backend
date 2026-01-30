const mongoose = require('mongoose');

// İLMEK Duyuru Şeması
const AnnouncementSchema = new mongoose.Schema({
    // Duyurunun ana başlığı
    title: { 
        type: String, 
        required: true 
    },
    // Duyurunun detaylı içeriği
    content: { 
        type: String, 
        required: true 
    },
    // Filtreleme için kullanılacak kategori (Akademik, Kültür, Burs, Genel)
    category: { 
        type: String, 
        default: 'Genel' 
    },
    // Duyuruyu paylaşan kişi (Varsayılan olarak Admin)
    author: { 
        type: String, 
        default: 'Admin' 
    },
    // Otomatik tarih atama (Duyuru oluşturulduğu anı kaydeder)
    date: { 
        type: Date, 
        default: Date.now 
    }
});

// Modeli dışa aktarıyoruz ki routes içinde kullanabilelim
module.exports = mongoose.model('Announcement', AnnouncementSchema);