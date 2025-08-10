const express = require('express');
const router = express.Router();
const Bilgisayar = require('../models/Bilgisayar');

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

// Sadece aktif durumdaki ürünleri getir
router.get('/listele', async (req, res) => {
  try {
    const bilgisayarlar = await Bilgisayar.find({ durum: 'aktif' }).sort({ siraNo: 1 });
    res.json(bilgisayarlar);
  } catch (err) {
    res.status(500).json({ message: 'Listeleme hatası', error: err.message });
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

// Ürün silme (durum güncelleme)
router.put('/sil/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const bilgisayar = await Bilgisayar.findById(id);
    if (!bilgisayar) return res.status(404).json({ message: 'Ürün bulunamadı' });

    bilgisayar.durum = 'silindi'; // Durumu silindi yapıyoruz
    await bilgisayar.save();

    res.json({ message: 'Ürün silindi (durum güncellendi)' });
  } catch (err) {
    res.status(500).json({ message: 'Silme işlemi hatası', error: err.message });
  }
});

module.exports = router;
