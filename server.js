const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();

// Middleware
app.use(cors({origin: "https://kki26.vercel.app"}));
app.use(express.json());

// 1. Koneksi Database
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Hore! Berhasil terhubung ke MongoDB Atlas!'))
  .catch((err) => console.error('❌ Waduh, koneksi gagal:', err.message));

// 2. Pembuatan Model
const Log = mongoose.model('GeotagInfo', new mongoose.Schema({
  day: String, date: String, time: String, x: Number, y: Number,
  sog_knot: Number, sog_kmh: Number, coordinate: Number, cog: Number
}, { versionKey: false }));

// 3. Fungsi Bantuan untuk Angka Acak
const rnd = (min, max) => (Math.random() * (max - min) + min);

// 4. Proses Utama (Hanya berjalan saat dipanggil/di-fetch oleh frontend)
app.get('/', (req, res) => {
    res.send('Backend Express berjalan di Render');
});

// Endpoint API
app.get('/api/data', async (req, res) => {
  try {
    const now = new Date();
    const knot = rnd(0, 25);

    // Membuat 1 data baru saat endpoint ini diakses
    const newData = await Log.create({
      day: now.toLocaleDateString('en-US', { weekday: 'long' }),
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString('en-GB'),
      x: rnd(0, 3000),
      y: rnd(0, 2700),
      sog_knot: knot,           
      sog_kmh: knot * 1.852,       
      coordinate: rnd(0, 360),     
      cog: rnd(0, 360)          
    });

    // Kirim data baru tersebut ke frontend
    res.json({ latest: newData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Nyalakan Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server berjalan pada port ${PORT}`);
});