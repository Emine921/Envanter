const form = document.getElementById('signupForm');
const mesajDiv = document.getElementById('mesaj');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  mesajDiv.textContent = "";
  mesajDiv.style.color = "black";

  const kullaniciAdi = document.getElementById('kullaniciAdi').value.trim();
  const email = document.getElementById('email').value.trim();
  const sifre = document.getElementById('sifre').value.trim();
  const rol = "admin"; // Sabit admin

  if (!kullaniciAdi || !email || !sifre) {
    mesajDiv.style.color = "red";
    mesajDiv.textContent = "Lütfen tüm alanları doldurun.";
    return;
  }

  try {
    const res = await fetch('/api/uye-ol', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kullaniciAdi, email, sifre, rol })
    });

    const data = await res.json();

    if (res.ok) {
      mesajDiv.style.color = "green";
      mesajDiv.textContent = data.mesaj + " Onay kodu için e-postanızı kontrol edin.";
      
      setTimeout(() => {
        window.location.href = `verify.html?email=${encodeURIComponent(email)}&rol=${encodeURIComponent(rol)}`;
      }, 2000);
    } else {
      mesajDiv.style.color = "red";
      mesajDiv.textContent = data.mesaj || "Kayıt sırasında bir hata oluştu.";
    }
  } catch (error) {
    mesajDiv.style.color = "red";
    mesajDiv.textContent = "Sunucuya bağlanırken hata oluştu.";
  }
});
