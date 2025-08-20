const express = require('express');
const router = express.Router();
const Laptop = require('../models/Laptop');

const ATIL_THRESHOLD = 10; // Atıl depodaki ürün sayısı eşik değeri

// ----------------- STATİK ROUTE'lar -----------------

// Test route → Dummy laptop ekleme
router.get('/test-ekle', async (req, res) => {
  try {
    const yeni = new Laptop({
      siraNo: 1,
      adSoyad: 'Test Kullanıcı',
      model: 'Test Model',
      seriNo: '12345',
      urunNo: '98765',
      konum: 'aktif'
    });
    await yeni.save();
    res.json({ mesaj: 'Dummy laptop eklendi', id: yeni._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Genel listeleme (sadece aktif ürünler)
router.get('/listele', async (req, res) => {
  const min = parseInt(req.query.minSiraNo) || 0;
  const max = parseInt(req.query.maxSiraNo) || Number.MAX_SAFE_INTEGER;

  try {
    const liste = await Laptop.find({
      siraNo: { $gte: min, $lte: max },
      durum: 'aktif',
      konum: 'aktif'
    }).sort({ siraNo: 1 });

    res.json(liste);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Listeleme sırasında hata oluştu.' });
  }
});

// Atıl depo ürünlerini listele
router.get('/atil-depo', async (req, res) => {
  try {
    const atilListe = await Laptop.find({ konum: 'atil-depo' }).sort({ siraNo: 1 });
    res.json(atilListe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Atıl depo listeleme hatası' });
  }
});

// Elektronik atık ürünlerini listele
router.get('/elektronik-atik', async (req, res) => {
  try {
    const eAtikListe = await Laptop.find({ konum: 'elektronik-atik' }).sort({ siraNo: 1 });
    res.json(eAtikListe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Elektronik atık listeleme hatası' });
  }
});

// ----------------- CRUD OPERASYONLARI -----------------

// Yeni laptop kaydı ekleme
router.post('/ekle', async (req, res) => {
  try {
    const yeniLaptop = new Laptop(req.body);
    await yeniLaptop.save();
    res.status(201).json({ mesaj: 'Laptop başarıyla kaydedildi.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Kayıt sırasında hata oluştu.' });
  }
});

// Laptop güncelleme
router.put('/guncelle/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const yeniVeri = req.body;

    const guncellenen = await Laptop.findByIdAndUpdate(id, yeniVeri, { new: true });
    if (!guncellenen) return res.status(404).json({ mesaj: 'Kayıt bulunamadı.' });

    res.json({ mesaj: 'Güncelleme başarılı', guncellenen });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Sunucu hatası', hata: error.message });
  }
});

// Silme işlemi → konumu 'atil-depo' yapıyoruz
router.put('/sil/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const laptop= await Laptop.findById(id);
    if (!laptop) return res.status(404).json({ message: 'Ürün bulunamadı' });

    laptop.konum = 'atil-depo';
    laptop.durum = 'pasif';
    await laptop.save();

    // Atıl depo sayısını kontrol et
    const atilSayisi = await Laptop.countDocuments({ konum: 'atil-depo' });
    if (atilSayisi >= ATIL_THRESHOLD) {
      await Laptop.updateMany(
        { konum: 'atil-depo' },
        { konum: 'elektronik-atik', durum: 'pasif' }
      );
    }

    res.json({ message: 'Ürün atıl depoya gönderildi.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Silme işlemi hatası', error: err.message });
  }
});

// Tek ürünü elektronik atığa gönder
router.put('/e-atik/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const laptop = await Laptop.findById(id);
    if (!laptop) return res.status(404).json({ message: 'Ürün bulunamadı' });

    laptop.konum = 'elektronik-atik';
    laptop.durum = 'pasif';
    await laptop.save();

    res.json({ message: 'Ürün elektronik atığa gönderildi.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'E-atığa gönderme hatası', error: err.message });
  }
});

// PUT /api/laptop/geri-al/:id - Laptopu atıl depodan veya e-atıktan geri alma
router.put('/geri-al/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const updatedItem = await Laptop.findByIdAndUpdate(
      id,
      { konum: 'aktif', durum: 'aktif' },
      { new: true }
    );
    if (!updatedItem) {
      return res.status(404).json({ error: 'Laptop bulunamadı.' });
    }
    res.json({ message: 'Laptop başarıyla envantere geri alındı.', updatedItem });
  } catch (err) {
    console.error('Geri alma işlemi hatası:', err);
    res.status(500).json({ error: 'Sunucu hatası: Laptop geri alınamadı.' });
  }
});

// ----------------- PARAMETRELİ ROUTE -----------------

// Tek bir laptopu ID ile getirme
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const laptop = await Laptop.findById(id);
    if (!laptop) return res.status(404).json({ mesaj: 'Laptop bulunamadı.' });
    res.json(laptop);
  } catch (err) {
    console.error(err);
    res.status(500).json({ mesaj: 'Laptop getirme hatası', error: err.message });
  }
});


module.exports = router;
