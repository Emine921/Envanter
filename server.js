const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const adminRoutes = require('./routes/admin');
const authRoutes = require('./routes/auth');
const bcrypt = require('bcrypt');
const bilgisayarRouter = require('./routes/bilgisayar');



const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Statik dosyalar için public klasörü
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB bağlantısı
mongoose
  .connect(
    'mongodb+srv://ozkokemine46:UEltv1UsryxUROsr@cluster0.7owfxr3.mongodb.net/stokdb?retryWrites=true&w=majority&appName=Cluster0'
  )
  .then(() => console.log('MongoDB bağlantısı başarılı!'))
  .catch((err) => console.error('MongoDB bağlantı hatası:', err));

// Auth rotalarını kullan
app.use('/api', authRoutes);

// Admin CRUD rotaları
app.use('/admin', adminRoutes);

// Product rotaları
const productRoutes = require('./routes/product');
app.use(productRoutes);

// Bilgisayar rotasını kullan
app.use('/api', bilgisayarRouter);



// Server başlat
const PORT = 3038;
app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor...`);
});
