const mongoose = require('mongoose');

const yaziciSchema = new mongoose.Schema({
  siraNo: { type: Number, required: true },
  durum: { type: String, enum: ['aktif', 'pasif'], default: 'aktif' }, 
  bolum: String,
  cihazTuru: String,
  model: String,
  seriNo: String,
  ipAdresi:String,
  konum: {
  type: String,
  enum: ['aktif', 'atil-depo', 'elektronik-atik'],
  default: 'aktif'
}

});
module.exports = mongoose.model('Yazici', yaziciSchema);
