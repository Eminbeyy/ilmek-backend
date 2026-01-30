require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');

// --- 1. ROTA DOSYALARINI ÇAĞIRIYORUZ ---
const authRoutes = require('./routes/auth');
const announcementRoutes = require('./routes/announcements');
const messageRoutes = require('./routes/messages');
const bloodRoutes = require('./routes/blood'); 
const statsRoutes = require('./routes/stats'); 
const maneviRoutes = require('./routes/manevi'); 
const chatRoutes = require('./routes/chat'); // <--- YENİ: Sohbet rotası eklendi

const app = express();

// --- 2. ARA YAZILIMLAR (MIDDLEWARE) ---
app.use(cors());
app.use(express.json());
app.use(morgan('dev')); // Terminalde istekleri loglar

// --- 3. MONGODB BAĞLANTISI ---
mongoose.connect(process.env.MONGO_URI, {
    serverApi: {
        version: '1',
        strict: true,
        deprecationErrors: true,
    }
})
.then(() => {
    console.log("--------------------------------------------------");
    console.log("✅ MongoDB Bağlantısı Başarılı!");
    console.log("--------------------------------------------------");
})
.catch(err => {
    console.error("❌ Bağlantı Hatası:", err);
});

// --- 4. ROTALAR (ROUTES) ---

// Ana Sayfa Testi
app.get('/', (req, res) => {
    res.status(200).send(`
        <div style="text-align:center; margin-top:50px; font-family:sans-serif;">
            <h1 style="color:#b8924e;">İLMEK Backend Aktif!</h1>
            <p style="color:green;">✅ Auth, Duyuru, Mesaj, Kan, Stats, Manevi ve Chat sistemleri hazır.</p>
        </div>
    `);
});

// API Kapıları (Endpoints)
app.use('/api/auth', authRoutes); 
app.use('/api/announcements', announcementRoutes); 
app.use('/api/messages', messageRoutes); 
app.use('/api/blood', bloodRoutes); 
app.use('/api/stats', statsRoutes); 
app.use('/api/manevi', maneviRoutes); 
app.use('/api/chat', chatRoutes); // <--- YENİ: Sohbet kapısı açıldı

// --- 5. SUNUCU BAŞLATMA ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Sunucu http://localhost:${PORT} adresinde açıldı`);
    console.log(`📡 Dinleniyor: Tüm sistemler (Chat dahil) stabil çalışıyor.`);
});