const express = require('express');
const router = express.Router();
const Bilgisayar = require('../models/Bilgisayar');

const ATIL_THRESHOLD = 10; // Atıl depodaki ürün sayısı eşik değeri

// Yeni bilgisayar kaydı ekleme
router.post('/bilgisayar/ekle', async (req, res) => {
  try {
    const yeniBilgisayar = new Bilgisayar(req.body);
    await yeniBilgisayar.save();
    res.status(201).json({ mesaj: 'Bilgisayar başarıyla kaydedildi.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Kayıt sırasında hata oluştu.' });
  }
});

// Genel listeleme (sadece aktif ürünler)
router.get('/bilgisayar/listele', async (req, res) => {
  const min = parseInt(req.query.minSiraNo) || 0;
  const max = parseInt(req.query.maxSiraNo) || Number.MAX_SAFE_INTEGER;

  try {
    const liste = await Bilgisayar.find({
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
router.get('/bilgisayar/atil-depo', async (req, res) => {
  try {
    const atilListe = await Bilgisayar.find({ konum: 'atil-depo' }).sort({ siraNo: 1 });
    res.json(atilListe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Atıl depo listeleme hatası' });
  }
});

// Elektronik atık ürünlerini listele
router.get('/bilgisayar/elektronik-atik', async (req, res) => {
  try {
    const eAtikListe = await Bilgisayar.find({ konum: 'elektronik-atik' }).sort({ siraNo: 1 });
    res.json(eAtikListe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Elektronik atık listeleme hatası' });
  }
});

// Bilgisayar güncelleme
router.put('/bilgisayar/guncelle/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const yeniVeri = req.body;

    const guncellenen = await Bilgisayar.findByIdAndUpdate(id, yeniVeri, { new: true });
    if (!guncellenen) return res.status(404).json({ mesaj: 'Kayıt bulunamadı.' });

    res.json({ mesaj: 'Güncelleme başarılı', guncellenen });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Sunucu hatası', hata: error.message });
  }
});

// Silme işlemi → aslında konumu 'atil-depo' yapıyoruz
router.put('/bilgisayar/sil/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const bilgisayar = await Bilgisayar.findById(id);
    if (!bilgisayar) return res.status(404).json({ message: 'Ürün bulunamadı' });

    console.log('Önce durum:', bilgisayar.durum, 'Konum:', bilgisayar.konum);

    // Konumu atıl depoya taşı ve durumu pasif yap
    bilgisayar.konum = 'atil-depo';
    bilgisayar.durum = 'pasif';

    console.log('Sonra durum:', bilgisayar.durum, 'Konum:', bilgisayar.konum);

    await bilgisayar.save();

    // Atıl depo sayısını kontrol et
    const atilSayisi = await Bilgisayar.countDocuments({ konum: 'atil-depo' });
    if (atilSayisi >= ATIL_THRESHOLD) {
      // Eşik aşıldıysa, atıl depodakileri elektronik atığa taşı
      const updateResult = await Bilgisayar.updateMany(
        { konum: 'atil-depo' },
        { konum: 'elektronik-atik', durum: 'pasif' }
      );
      console.log(`Atıl depodaki ürünler elektronik atığa taşındı. Güncellenen sayısı: ${updateResult.modifiedCount}`);
    }

    res.json({ message: 'Ürün atıl depoya gönderildi.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Silme işlemi hatası', error: err.message });
  }
});

// Tek ürünü elektronik atığa gönder
router.put('/bilgisayar/e-atik/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const bilgisayar = await Bilgisayar.findById(id);
    if (!bilgisayar) return res.status(404).json({ message: 'Ürün bulunamadı' });

    bilgisayar.konum = 'elektronik-atik';
    bilgisayar.durum = 'pasif';
    await bilgisayar.save();

    res.json({ message: 'Ürün elektronik atığa gönderildi.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'E-atığa gönderme hatası', error: err.message });
  }
});

module.exports = router;
