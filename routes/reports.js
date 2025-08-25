// routes/reports.js
const express = require('express');
const router = express.Router();
const Laptop = require('../models/Laptop');
const Bilgisayar = require('../models/Bilgisayar');

router.get('/category', async (req, res) => {
  try {
    // Bilgisayar ve Laptop koleksiyonlarını birleştirip cihazTuru ile say
    const bilgisayarCount = await Bilgisayar.countDocuments({ cihazTuru: 'Bilgisayar' });
    const laptopCount = await Laptop.countDocuments({ cihazTuru: 'Laptop' });

    res.json([
      { kategori: "Bilgisayar", count: bilgisayarCount },
      { kategori: "Laptop", count: laptopCount }
    ]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Kategori raporu alınamadı." });
  }
});

// Konum Bazlı Ürünler
router.get('/location', async (req, res) => {
    try {
      // Bilgisayar konumları
      const bilgisayarLocations = await Bilgisayar.aggregate([
        { $group: { _id: "$konum", count: { $sum: 1 } } }
      ]);
  
      // Laptop konumları
      const laptopLocations = await Laptop.aggregate([
        { $group: { _id: "$konum", count: { $sum: 1 } } }
      ]);
  
      // İkisini birleştir ve toplam sayıları bul
      const allLocations = {};
  
      [...bilgisayarLocations, ...laptopLocations].forEach(item => {
        if (allLocations[item._id]) {
          allLocations[item._id] += item.count;
        } else {
          allLocations[item._id] = item.count;
        }
      });
  
      // JSON formatına çevir
      const result = Object.keys(allLocations).map(key => ({
        konum: key,
        count: allLocations[key]
      }));
  
      res.json(result);
  
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Konum raporu alınamadı." });
    }
  });

  // Son 7 Gün Kayıtları
router.get('/weekly', async (req, res) => {
    try {
      const today = new Date();
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(today.getDate() - 6); // 7 gün dahil, bugünü de sayıyoruz
  
      // Bilgisayarlar
      const bilgisayarWeekly = await Bilgisayar.aggregate([
        { $match: { tarih: { $gte: sevenDaysAgo, $lte: today } } },
        { $group: { 
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$tarih" } },
            count: { $sum: 1 } 
        } },
        { $sort: { _id: 1 } }
      ]);
  
      // Laptoplar
      const laptopWeekly = await Laptop.aggregate([
        { $match: { tarih: { $gte: sevenDaysAgo, $lte: today } } },
        { $group: { 
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$tarih" } },
            count: { $sum: 1 } 
        } },
        { $sort: { _id: 1 } }
      ]);
  
      // Günleri birleştir ve toplam sayıları bul
      const dayCounts = {};
  
      [...bilgisayarWeekly, ...laptopWeekly].forEach(item => {
        if (dayCounts[item._id]) {
          dayCounts[item._id] += item.count;
        } else {
          dayCounts[item._id] = item.count;
        }
      });
  
      // Son 7 günün tüm günlerini kapsayan bir dizi oluştur
      const result = [];
      for (let i = 0; i < 7; i++) {
        const day = new Date(sevenDaysAgo);
        day.setDate(sevenDaysAgo.getDate() + i);
        const dayStr = day.toISOString().split('T')[0];
        result.push({
          tarih: dayStr,
          count: dayCounts[dayStr] || 0
        });
      }
  
      res.json(result);
  
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Haftalık rapor alınamadı." });
    }
  });
  
  router.get("/ageing", async (req, res) => {
    try {
      const now = new Date();
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(now.getMonth() - 3);
  
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(now.getMonth() - 6);
  
      const data = await Bilgisayar.aggregate([
        {
          $project: {
            aralik: {
              $switch: {
                branches: [
                  { case: { $gte: ["$tarih", threeMonthsAgo] }, then: "0-3 Ay" },
                  {
                    case: {
                      $and: [
                        { $lt: ["$tarih", threeMonthsAgo] },
                        { $gte: ["$tarih", sixMonthsAgo] }
                      ]
                    },
                    then: "3-6 Ay"
                  }
                ],
                default: "6+ Ay"
              }
            }
          }
        },
        {
          $group: {
            _id: "$aralik",
            count: { $sum: 1 }
          }
        }
      ]);
  
      res.json(data);
    } catch (err) {
      console.error("Ageing raporu hatası:", err);
      res.status(500).json({ error: "Rapor oluşturulamadı" });
    }
  });

module.exports = router;
