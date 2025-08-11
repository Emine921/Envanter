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

// Listeleme işlemi 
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

    // Konumu atıl depoya taşı
    bilgisayar.konum = 'atil-depo';
    await bilgisayar.save();

    // Atıl depo sayısını kontrol et
    const atilSayisi = await Bilgisayar.countDocuments({ konum: 'atil-depo' });
    if (atilSayisi >= ATIL_THRESHOLD) {
      // Eşik aşıldıysa, atıl depodakileri elektronik atığa taşı
      await Bilgisayar.updateMany(
        { konum: 'atil-depo' },
        { konum: 'elektronik-atik' }
      );
    }

    res.json({ message: 'Ürün atıl depoya gönderildi.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Silme işlemi hatası', error: err.message });
  }
});

// Atıl depo ürünlerini listele
router.get('/bilgisayar/atil-depo', async (req, res) => {
  try {
    const liste = await Bilgisayar.find({ konum: 'atil-depo' }).sort({ siraNo: 1 });
    res.json(liste);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Atıl depo listeleme hatası' });
  }
});
// Tek ürünü elektronik atığa gönder
router.put('/bilgisayar/e-atik/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const bilgisayar = await Bilgisayar.findById(id);
    if (!bilgisayar) return res.status(404).json({ message: 'Ürün bulunamadı' });

    bilgisayar.konum = 'elektronik-atik';
    await bilgisayar.save();

    res.json({ message: 'Ürün elektronik atığa gönderildi.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'E-atığa gönderme hatası', error: err.message });
  }
});

// Elektronik atık ürünlerini listele
router.get('/bilgisayar/elektronik-atik', async (req, res) => {
  try {
    const liste = await Bilgisayar.find({ konum: 'elektronik-atik' }).sort({ siraNo: 1 });
    res.json(liste);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mesaj: 'Elektronik atık listeleme hatası' });
  }
});


module.exports = router;
