const express = require('express');
const router = express.Router();
const path = require('path');
const Product = require('../models/product');

// Admin ana sayfa
router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/admin.html'));
});

// Ürün ekle sayfası (form)
router.get('/urun-ekle', (req, res) => {
  res.sendFile(path.join(__dirname, '../views/admin/urunEkle.html'));
});

// Ürün ekleme POST işlemi
router.post('/urun-ekle', async (req, res) => {
  try {
    const yeniUrun = new Product({
      name: req.body.name,
      stock: req.body.stock,
      barcode: req.body.barcode,
      category: req.body.category,
      location: req.body.location
    });

    await yeniUrun.save();

    // Başarı sayfasına yönlendir
    res.redirect('/admin/urun-ekle-success');
  } catch (err) {
    console.error(err);
    res.status(500).send("Ürün kaydedilirken hata oluştu.");
  }
});

// Başarı sayfası route'u
router.get('/urun-ekle-success', (req, res) => {
  res.sendFile(path.join(__dirname, '../views/admin/urunEkle-success.html'));
});

module.exports = router;
