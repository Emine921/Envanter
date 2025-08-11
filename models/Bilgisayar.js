const mongoose = require('mongoose');

const bilgisayarSchema = new mongoose.Schema({
  siraNo: { type: Number, required: true },
  lokasyon: String,
  durum: { type: String, enum: ['aktif', 'pasif'], default: 'aktif' }, 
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
konum: {
  type: String,
  enum: ['aktif', 'atil-depo', 'elektronik-atik'],
  default: 'aktif'
}

});
module.exports = mongoose.model('Bilgisayar', bilgisayarSchema);
