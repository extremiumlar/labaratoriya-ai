# Labaratoriya-AI — maktab o'quvchilari uchun virtual laboratoriya

Maktab o'quvchilari real reaktivlar va jihozlarsiz tajriba o'tkazishi uchun **virtual
laboratoriya** platformasi. O'quvchi tajribani bosqichma-bosqich bajaradi, oxirida
test savollariga javob beradi — natijalar (ball, bosqichlar, test) bazaga yoziladi va
o'qituvchi ularni kuzata oladi. AI (Google Gemini) tushuntirish va yordam beradi.

## Asosiy imkoniyatlar

- Interaktiv virtual tajribalar (bosqichma-bosqich, ball tizimi bilan)
- Har urinish bo'yicha hisobot: o'quvchi, sinf, maktab, ball, bajarilgan bosqichlar,
  test natijalari (`ExperimentAttempt`)
- AI yordamchi — tajriba natijalarini tushuntirish (Google Gemini API)
- Fikr-mulohaza yig'ish (`FeedbackEntry`: o'quvchi/o'qituvchi)
- Sahifa statistikasi (`PageHit`)

## Texnologiyalar

- **Python, Django 5** — backend
- **Google Gemini API** (`google-generativeai`) — AI yordamchi
- **Frontend** — alohida `frontend/` papkada
- **Whitenoise** — statik fayllar (production)

## Loyiha tuzilishi

```
config/        — Django sozlamalari
labaratoriya/  — asosiy app: tajriba urinishlari, feedback, statistika
frontend/      — foydalanuvchi interfeysi
```

## Ishga tushirish

```bash
pip install -r requirements.txt
cp .env.example .env   # GEMINI_API_KEY va boshqa sozlamalarni to'ldiring
python manage.py migrate
python manage.py runserver
```
