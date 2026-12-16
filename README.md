# Velzh — IOAI 2027 tayyorgarlik

Netlify uchun statik sayt va ixtiyoriy AI yozma-feedback funksiyasi.

## Netlify deploy
1. Netlify hisobiga kiring: https://app.netlify.com/
2. Add new site → Import an existing project → GitHub.
3. `mrxdm007-uz/velzh` repozitoriysini tanlang.
4. Build command bo‘sh qolsin, Publish directory `.` bo‘lsin.
5. Deploy site tugmasini bosing.

## AI feedback
Netlify dashboard → Site configuration → Environment variables:
- `OPENAI_API_KEY` — OpenAI API kalitingiz
- `OPENAI_MODEL` — ixtiyoriy, standart qiymat `gpt-4.1-mini`

So‘ng qayta deploy qiling. API kalitini GitHub kodiga joylamang. ChatGPT Plus obunasi API kreditlarini o‘z ichiga olmaydi; API alohida billing talab qilishi mumkin.

## Eslatma
Bu mustaqil mashq loyihasi, rasmiy IOAI platformasi emas. Javoblar va yozma matn hozircha faqat shu brauzerda saqlanadi. Login, admin panel va qurilmalararo sinxronlash hozircha mavjud emas.
