const loginForm = document.getElementById('loginForm');
const mesaj = document.getElementById('mesaj');

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  mesaj.textContent = "";
  mesaj.style.color = "black";

  const email = loginForm.email.value.trim();
  const sifre = loginForm.sifre.value.trim();

  if (!email || !sifre) {
    mesaj.style.color = "red";
    mesaj.textContent = "Lütfen tüm alanları doldurun.";
    return;
  }

  try {
    const res = await fetch('/api/giris', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, sifre, rol: "admin" }) // rol sabit admin
    });

    const data = await res.json();

    if (res.ok) {
      mesaj.style.color = "red";
      mesaj.textContent = data.mesaj + " Yönlendiriliyorsunuz...";

      setTimeout(() => {
        window.location.href = 'admin.html'; // sadece admin sayfasına yönlendir
      }, 1500);
    } else {
      mesaj.style.color = "red";
      mesaj.textContent = data.mesaj || "Giriş başarısız.";
    }
  } catch (err) {
    mesaj.style.color = "red";
    mesaj.textContent = "Sunucuya bağlanırken hata oluştu.";
  }
});
