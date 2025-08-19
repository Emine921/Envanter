const express = require('express');
const router = express.Router();
const { Document, Packer, Paragraph, TextRun, AlignmentType } = require('docx');

// POST /api/zimmet-formu-olustur
router.post('/zimmet-formu-olustur', async (req, res) => {
    try {
        const data = req.body;
        console.log('Sunucuya Gelen Zimmet Verileri:', data);

        const tarih = new Date().toLocaleDateString();

        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        children: [new TextRun({ text: `Tarih: ${tarih}`, bold: true })],
                        alignment: AlignmentType.END
                    }),
                    new Paragraph({
                        children: [new TextRun(`Aşağıda modeli ve seri numarası yazılı Bilgisayar Sn. ${data.adSoyad || ''}'a geçici süreliğine teslim edilmiştir.`)],
                        spacing: { after: 200 }
                    }),
                    new Paragraph({ children: [new TextRun({ text: `Modeli: ${data.model || ''}`, bold: true })] }),
                    new Paragraph({ children: [new TextRun({ text: `Serial No: ${data.seriNo || ''}`, bold: true })] }),
                    new Paragraph({ children: [new TextRun({ text: `Ürün No: ${data.urunNo || ''}`, bold: true })] }),
                    // Bu kısımlar Word belgesinde boş kalacak, böylece kullanıcı elle doldurabilir.
                    new Paragraph({ children: [new TextRun({ text: `Computer Name:`, bold: true })] }),
                    new Paragraph({ children: [new TextRun({ text: `Kullanıcı Adı: ${data.adSoyad || ''}`, bold: true })] }),
                    new Paragraph({ children: [new TextRun({ text: `Geçici Şifre:`, bold: true })] }),
                    new Paragraph({ children: [new TextRun({ text: `e-mail:`, bold: true })] }),
                    new Paragraph({
                        children: [new TextRun({ text: `webmail:`, bold: true })],
                        spacing: { after: 400 }
                    }),
                    
                    new Paragraph({ children: [new TextRun('☐ Disk formatlanması yapıldı.')] }),
                    new Paragraph({ children: [new TextRun('☐ İşletim sistemi yüklendi.')] }),
                    new Paragraph({ children: [new TextRun('☐ Uygulamalar yüklendi.')] }),
                    new Paragraph({
                        children: [new TextRun('☐ Sıfır makine verildi.')],
                        spacing: { after: 400 }
                    }),

                    new Paragraph({
                        children: [
                            new TextRun({ text: 'NOT:', bold: true }),
                            new TextRun(' Bilgisayara Limewire, Bearshare, Bittorent, E-donkey vs. Programların yüklenmesi yasaktır. Ayrıca Lisanssız bütün programların yüklenmesi yasaktır.')
                        ],
                        spacing: { after: 400 }
                    }),
                    
                    new Paragraph({
                        children: [
                            new TextRun({ text: 'Teslim Eden', bold: true }),
                            new TextRun({ text: ' '.repeat(50) }),
                            new TextRun({ text: 'Teslim Alan', bold: true })
                        ],
                        alignment: AlignmentType.CENTER
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: ' ', bold: true }), // Bu kısım boş bırakıldı
                            new TextRun({ text: ' '.repeat(50) }),
                            new TextRun({ text: data.adSoyad || '', bold: true })
                        ],
                        spacing: { after: 100 },
                        alignment: AlignmentType.CENTER
                    }),
                    new Paragraph({
                        children: [
                            new TextRun('_________________'),
                            new TextRun({ text: ' '.repeat(50) }),
                            new TextRun('_________________')
                        ],
                        alignment: AlignmentType.CENTER
                    }),
                    new Paragraph({
                        children: [
                            new TextRun('İmza'),
                            new TextRun({ text: ' '.repeat(60) }),
                            new TextRun('İmza')
                        ],
                        alignment: AlignmentType.CENTER
                    })
                ]
            }]
        });

        const buffer = await Packer.toBuffer(doc);

        res.set({
            'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition': `attachment; filename=zimmet-formu-${(data.adSoyad || 'form').replace(/\s+/g,'-')}.docx`,
            'Content-Length': buffer.length
        });
        res.send(buffer);

    } catch (err) {
        console.error("Zimmet formu oluşturma hatası:", err);
        res.status(500).json({ error: 'Word dosyası oluşturulurken bir hata oluştu: ' + err.message });
    }
});

module.exports = router;