const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const authRoutes = require('./routes/auth');
const bcrypt = require('bcrypt');
const laptopRouter = require('./routes/laptop');

const bilgisayarRouter = require('./routes/bilgisayar');
const zimmetRouter = require('./routes/zimmet');
const reportsRouter = require('./routes/reports');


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


// Laptop rotasını kullan
app.use('/api/laptop', laptopRouter);

// Bilgisayar rotasını kullan
app.use('/api/bilgisayar', bilgisayarRouter);


// Zimmet rotalarını kullan
app.use('/api', zimmetRouter);


// Rapor rotalarını kullan
app.use('/api/reports', reportsRouter);


// Server başlat
const PORT = 3039;
app.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor...`);
});
