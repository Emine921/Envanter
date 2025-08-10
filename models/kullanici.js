const mongoose = require('mongoose');

const kullaniciSchema = new mongoose.Schema({
  kullaniciAdi: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  sifre: { type: String, required: true },
  onayKodu: String,
  aktifMi: { type: Boolean, default: false },
  rol: { type: String, default: 'kullanici' },
  createdAt: { type: Date, default: Date.now }, 
});

// Şifre kontrol fonksiyonu (girişte kullanmak için)
kullaniciSchema.methods.sifreKontrol = async function (girdilenSifre) {
  const bcrypt = require('bcrypt');
  return await bcrypt.compare(girdilenSifre, this.sifre);
};

module.exports = mongoose.model("Kullanici", kullaniciSchema);
