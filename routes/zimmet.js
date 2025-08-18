const express = require('express');
const router = express.Router();
const { Document, Packer, Paragraph, TextRun } = require('docx');
const Bilgisayar = require('../models/Bilgisayar');


// POST /api/zimmet-formu-olustur
router.post('/zimmet-formu-olustur', async (req, res) => {
    try {
        const data = req.body;

        // Tarih
        const tarih = new Date().toLocaleDateString();

        // Word dokümanı oluştur
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({ text: `Tarih: ${tarih}`, spacing: { after: 200 } }),
                    new Paragraph({ text: `Aşağıda modeli ve seri numarası yazılı Bilgisayar Sn. ${data.adSoyad}'a geçici süreliğine teslim edilmiştir.`, spacing: { after: 200 } }),
                    new Paragraph({ text: `Modeli: ${data.model}` }),
                    new Paragraph({ text: `Serial No: ${data.seriNo}` }),
                    new Paragraph({ text: `Ürün No: ${data.urunNo}` }),
                    new Paragraph({ text: `Computer Name: ${data.computerName}` }),
                    new Paragraph({ text: `Kullanıcı Adı: ${data.adSoyad}` }),
                    new Paragraph({ text: `Geçici Şifre: ${data.geciciSifre}` }),
                    new Paragraph({ text: `e-mail: ${data.email}` }),
                    new Paragraph({ text: `webmail: ${data.webmail}`, spacing: { after: 200 } }),
                    new Paragraph({ text: '☐ Disk formatlanması yapıldı.' }),
                    new Paragraph({ text: '☐ İşletim sistemi yüklendi.' }),
                    new Paragraph({ text: '☐ Uygulamalar yüklendi.' }),
                    new Paragraph({ text: '☐ Sıfır makine verildi.', spacing: { after: 200 } }),
                    new Paragraph({ text: 'NOT: Bilgisayara Limewire, Bearshare, Bittorent, E-donkey vs. Programların yüklenmesi yasaktır. Ayrıca Lisanssız bütün programların yüklenmesi yasaktır.', spacing: { after: 200 } }),
                    new Paragraph({ text: `Teslim Eden                              Teslim Alan` }),
                    new Paragraph({ text: `${data.teslimEdenIsmi}                    ${data.adSoyad}`, spacing: { after: 200 } }),
                    new Paragraph({ text: '_________________                        _________________' }),
                    new Paragraph({ text: '     İmza                                     İmza' })
                ]
            }]
        });

        // Word dosyasını buffer olarak oluştur
        const buffer = await Packer.toBuffer(doc);

        // Response gönder
        res.set({
            'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition': `attachment; filename=zimmet-formu-${data.adSoyad.replace(/\s+/g,'-')}.docx`,
            'Content-Length': buffer.length
        });
        res.send(buffer);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Word dosyası oluşturulamadı' });
    }
});

module.exports = router;
