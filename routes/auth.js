const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const Kullanici = require('../models/kullanici');

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'ozkokemine46@gmail.com',
    pass: 'dpmupgpwjcnbbelc' // Nodemailer şifren burada kalacak
  }
});

// Üye ol - yeni kullanıcı oluşturma ve onay kodu gönderme
router.post('/uye-ol', async (req, res) => {
  const { kullaniciAdi, email, sifre, rol } = req.body;

  try {
    const mevcutKullanici = await Kullanici.findOne({ email });
    if (mevcutKullanici) {
      return res.status(400).json({ mesaj: 'Bu e-posta ile zaten kayıt yapılmış.' });
    }

    // Şifreyi burada hashle
    const hashedPassword = await bcrypt.hash(sifre, 10);

    const onayKodu = Math.floor(100000 + Math.random() * 900000).toString();

    const yeniKullanici = new Kullanici({
      kullaniciAdi,
      email,
      sifre: hashedPassword,
      onayKodu,
      rol: rol || 'kullanici',
      aktifMi: false,
    });

    await yeniKullanici.save();

    await transporter.sendMail({
      from: 'ozkokemine46@gmail.com',
      to: email,
      subject: 'Üyelik Onay Kodu',
      text: `Merhaba ${kullaniciAdi},\n\nOnay kodunuz: ${onayKodu}\n\nBu kodu kullanarak hesabınızı aktive edebilirsiniz.`,
    });

    res.status(201).json({ mesaj: 'Onay kodu e-posta adresinize gönderildi!' });
  } catch (err) {
    console.error('Kayıt işlemi sırasında hata:', err);
    res.status(500).json({ mesaj: 'Kayıt işlemi sırasında hata oluştu', hata: err.message });
  }
});

// Hesap onaylama
router.post('/onayla', async (req, res) => {
  const { email, onayKodu } = req.body;

  try {
    const kullanici = await Kullanici.findOne({ email });
    if (!kullanici) return res.status(400).json({ mesaj: 'Kullanıcı bulunamadı.' });
    if (kullanici.aktifMi) return res.status(400).json({ mesaj: 'Hesap zaten aktif.' });
    if (kullanici.onayKodu !== onayKodu) return res.status(400).json({ mesaj: 'Geçersiz onay kodu.' });

    kullanici.aktifMi = true;
    kullanici.onayKodu = null;
    await kullanici.save();

    res.json({ mesaj: 'Hesap başarıyla aktifleştirildi.' });
  } catch (err) {
    console.error('Onaylama sırasında hata:', err);
    res.status(500).json({ mesaj: 'Onaylama sırasında hata oluştu', hata: err.message });
  }
});

// Giriş yapma (rol kontrolü ile)
router.post('/giris', async (req, res) => {
  const { email, sifre, rol } = req.body;

  try {
    console.log(`[GİRİŞ] İstek geldi - email: ${email}, rol: ${rol}`);

    const kullanici = await Kullanici.findOne({ email });
    if (!kullanici) {
      console.log(`[GİRİŞ] Kullanıcı bulunamadı: ${email}`);
      return res.status(400).json({ mesaj: 'Kullanıcı bulunamadı.' });
    }
    console.log(`[GİRİŞ] Kullanıcı bulundu: ${kullanici.kullaniciAdi}`);

    if (!kullanici.aktifMi) {
      console.log(`[GİRİŞ] Hesap aktif değil: ${email}`);
      return res.status(400).json({ mesaj: 'Hesap henüz aktif değil.' });
    }

    if (kullanici.rol !== rol) {
      console.log(`[GİRİŞ] Rol uyuşmuyor. Kullanıcı rolü: ${kullanici.rol}, istenen rol: ${rol}`);
      return res.status(403).json({ mesaj: 'Bu role erişim izniniz yok.' });
    }

    const sifreDogruMu = await bcrypt.compare(sifre, kullanici.sifre);
    console.log(`[GİRİŞ] Şifre doğrulama sonucu: ${sifreDogruMu}`);

    if (!sifreDogruMu) {
      console.log(`[GİRİŞ] Şifre yanlış: ${email}`);
      return res.status(400).json({ mesaj: 'Şifre yanlış.' });
    }

    console.log(`[GİRİŞ] Giriş başarılı: ${kullanici.kullaniciAdi}`);

    res.json({
      mesaj: 'Giriş başarılı.',
      kullaniciAdi: kullanici.kullaniciAdi,
      email: kullanici.email,
      rol: kullanici.rol,
    });
  } catch (err) {
    console.error('[GİRİŞ] Hata:', err);
    res.status(500).json({ mesaj: 'Giriş sırasında hata oluştu', hata: err.message });
  }
});

module.exports = router;