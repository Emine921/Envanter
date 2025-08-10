const express = require('express');
const router = express.Router();
const Product = require('../models/product');  // model dosyanın yoluna dikkat et

// Kategorileri benzersiz şekilde getir
router.get('/api/kategoriler', async (req, res) => {
  try {
    const kategoriler = await Product.distinct('category');
    res.json(kategoriler);
  } catch (err) {
    res.status(500).json({ mesaj: "Kategoriler alınamadı." });
  }
});

// Kategoriye göre ürünleri getir (veya tüm ürünler)
router.get('/api/urunler', async (req, res) => {
  try {
    const filter = {};
    if (req.query.kategori) {
      filter.category = req.query.kategori;
    }

    const urunler = await Product.find(filter).sort({ createdAt: -1 }); // Yeni ürün üstte
    res.json(urunler);
  } catch (err) {
    res.status(500).json({ mesaj: "Ürünler alınamadı." });
  }
});


// ✅ Belirli ID’ye sahip bir ürünü getir
router.get('/api/urunler/:id', async (req, res) => {
  try {
    const urun = await Product.findById(req.params.id);
    if (!urun) return res.status(404).json({ mesaj: "Ürün bulunamadı." });

    res.json(urun);
  } catch (err) {
    res.status(500).json({ mesaj: "Ürün getirilirken hata oluştu." });
  }
});


// ✅ Belirli ID’ye sahip bir ürünü güncelle
router.put('/api/urunler/:id', async (req, res) => {
  try {
    const guncellenmisUrun = await Product.findByIdAndUpdate(
      req.params.id,
      req.body, // gelen verilerle güncelle
      { new: true, runValidators: true } // yeni halini döndür, doğrulamaları çalıştır
    );

    if (!guncellenmisUrun) return res.status(404).json({ mesaj: "Ürün bulunamadı." });

    res.json(guncellenmisUrun);
  } catch (err) {
    res.status(500).json({ mesaj: "Ürün güncellenirken hata oluştu." });
  }
});

module.exports = router;
