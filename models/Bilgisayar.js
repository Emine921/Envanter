const mongoose = require('mongoose');

const bilgisayarSchema = new mongoose.Schema({
  siraNo: { type: Number, required: true },
  lokasyon: String,
  durum: { type: String, default: 'aktif' }, 
bolum: String,
  adSoyad: String,
  kullaniciYetkisi: String,
  pcNo: String,
  office: String,
  cihazTuru: String,
  marka: String,
  model: String,
  urunNo: String,
  seriNo: String,
  cpu: String,
  ram: String,
  disk: String,
  firma: String,
  tarih: Date,
  faturaNo: String,
  monitorModel: String,
  monitorNo: String,
  monitorSeriNo: String,
  monitorFirma: String,
  monitorTarih: Date,
  monitorFaturaNo: String,

});

module.exports = mongoose.model('Bilgisayar', bilgisayarSchema);
