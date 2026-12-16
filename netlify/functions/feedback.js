exports.handler = async (event) => {
  const headers = { "Content-Type": "application/json; charset=utf-8" };

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Faqat POST so‘rovi qabul qilinadi." }) };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({ error: "Gemini hali ulanmagan. Netlify Environment Variables bo‘limiga GEMINI_API_KEY qo‘shing." })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const answer = String(body.text || "").trim().slice(0, 12000);
    if (!answer) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Yozma javob bo‘sh." }) };
    }

    const prompt = [
      "Sen Velzh IOAI tayyorgarlik platformasining o‘zbek tilidagi AI murabbiyisan.",
      "O‘quvchi yuborgan algoritm yoki yozma yechimni xolis tekshir.",
      "Javobni o‘zbek tilida va quyidagi tartibda ber:",
      "1. Umumiy baho",
      "2. To‘g‘ri jihatlar",
      "3. Xatolar yoki yetishmayotgan qismlar",
      "4. Yaxshilash bo‘yicha aniq tavsiyalar",
      "5. Vaqt va xotira murakkabligi (faqat kod yoki algoritm yetarli bo‘lsa).",
      "Masala sharti berilmagan bo‘lsa, uni o‘zing to‘qima; kerakli ma’lumotni so‘ra.",
      "Kodni ko‘rsang, mantiqiy xatolar va chegaraviy holatlarni ham tekshir.",
      "",
      "O‘quvchining javobi:",
      answer
    ].join("\n");

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 900 }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      const message = data.error?.message || "Gemini API so‘rovi bajarilmadi.";
      const status = response.status === 429 ? 429 : (response.status >= 500 ? 502 : 400);
      return { statusCode: status, headers, body: JSON.stringify({ error: message }) };
    }

    const feedback = (data.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "")
      .join("\n")
      .trim();

    if (!feedback) {
      return { statusCode: 502, headers, body: JSON.stringify({ error: "Gemini bo‘sh javob qaytardi. Qayta urinib ko‘ring." }) };
    }

    return { statusCode: 200, headers, body: JSON.stringify({ feedback }) };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Server xatosi: " + error.message })
    };
  }
};
