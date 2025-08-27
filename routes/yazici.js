const express = require('express');
const router = express.Router();
const Yazici = require('../models/Yazici');

const ATIL_THRESHOLD = 10; // Atıl depodaki yazıcı sayısı eşik değeri

// ----------------- STATİK ROUTE'lar -----------------

// Test route → Dummy yazıcı ekleme
router.get('/test-ekle', async (req, res) => {
  try {
    const yeni = new Yazici({
      siraNo: 1,
      bolum: 'IT',
      cihazTuru: 'Yazıcı',
      model: 'HP LaserJet',
      seriNo: 'YAZ12345',
      ipAdresi: '192.168.1.100',
      konum: 'aktif'
    });
    await yeni.save();
    res.json({ mesaj: 'Dummy yazıcı eklendi', id: yeni._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Genel listeleme (sadece aktif yazıcılar)
router.get('/listele', async (req, res) => {
  const min = parseInt(req.query.minSiraNo) || 0;
  const max = parseInt(req.query.maxSiraNo) || Number.MAX_SAFE_INTEGER;

  try {
    const liste = await Yazici.find({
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

// Atıl depo yazıcıları listele
router.get('/atil-depo', async (req, res) => {
  try {
    const atilListe = await Yazici.find({ konum: 'atil-depo' }).sort({ siraNo: 1 });
    res.json(atilListe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Atıl depo listeleme hatası' });
  }
});

// Elektronik atık yazıcıları listele
router.get('/elektronik-atik', async (req, res) => {
  try {
    const eAtikListe = await Yazici.find({ konum: 'elektronik-atik' }).sort({ siraNo: 1 });
    res.json(eAtikListe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Elektronik atık listeleme hatası' });
  }
});

// ----------------- CRUD OPERASYONLARI -----------------

router.post('/ekle', async (req, res) => {
  try {
    const yeniYazici = new Yazici(req.body);
    await yeniYazici.save();
    res.status(201).json({ mesaj: 'Yazıcı başarıyla kaydedildi.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Kayıt sırasında hata oluştu.' });
  }
});

// Yazıcı güncelleme
router.put('/guncelle/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const yeniVeri = req.body;

    const guncellenen = await Yazici.findByIdAndUpdate(id, yeniVeri, { new: true });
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
    const yazici = await Yazici.findById(id);
    if (!yazici) return res.status(404).json({ message: 'Ürün bulunamadı' });

    yazici.konum = 'atil-depo';
    yazici.durum = 'pasif';
    await yazici.save();

    // Atıl depo sayısını kontrol et
    const atilSayisi = await Yazici.countDocuments({ konum: 'atil-depo' });
    if (atilSayisi >= ATIL_THRESHOLD) {
      await Yazici.updateMany(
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
    const yazici = await Yazici.findById(id);
    if (!yazici) return res.status(404).json({ message: 'Ürün bulunamadı' });

    yazici.konum = 'elektronik-atik';
    yazici.durum = 'pasif';
    await yazici.save();

    res.json({ message: 'Ürün elektronik atığa gönderildi.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'E-atığa gönderme hatası', error: err.message });
  }
});

// PUT /api/yazici/geri-al/:id
router.put('/geri-al/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const updatedItem = await Yazici.findByIdAndUpdate(
      id,
      { konum: 'aktif', durum: 'aktif' },
      { new: true }
    );

    if (!updatedItem) {
      return res.status(404).json({ error: 'Yazıcı bulunamadı.' });
    }
    res.json({ message: 'Yazıcı başarıyla envantere geri alındı.', updatedItem });
  } catch (err) {
    console.error('Geri alma işlemi hatası:', err);
    res.status(500).json({ error: 'Sunucu hatası: Yazıcı geri alınamadı.' });
  }
});

// ----------------- PARAMETRELİ ROUTE -----------------

// Tek bir yazıcıyı ID ile getirme
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const yazici = await Yazici.findById(id);
    if (!yazici) return res.status(404).json({ mesaj: 'Yazıcı bulunamadı.' });
    res.json(yazici);
  } catch (err) {
    console.error(err);
    res.status(500).json({ mesaj: 'Yazıcı getirme hatası', error: err.message });
  }
});

module.exports = router;
