exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Faqat POST so‘rovi qabul qilinadi." }) };
  }
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { statusCode: 503, body: JSON.stringify({ error: "OPENAI_API_KEY Netlify environment variables’da sozlanmagan." }) };
  }
  try {
    const body = JSON.parse(event.body || "{}");
    const answer = String(body.text || "").trim().slice(0, 12000);
    if (!answer) return { statusCode: 400, body: JSON.stringify({ error: "Yozma javob bo‘sh." }) };
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: "Sen IOAI tayyorgarligi uchun o‘zbek tilida yordam beruvchi o‘qituvchisan. O‘quvchining yechimini bahola: to‘g‘ri jihatlar, xatolar, yaxshilash yo‘llari va murakkablik tahlili. Yetishmayotgan masala shartini to‘qima.",
        input: answer,
        max_output_tokens: 700
      })
    });
    const data = await response.json();
    if (!response.ok) return { statusCode: response.status, body: JSON.stringify({ error: data.error?.message || "AI API so‘rovi bajarilmadi." }) };
    const feedback = (data.output || []).flatMap(x => x.content || []).filter(x => x.type === "output_text").map(x => x.text).join("\n") || "AI javobi bo‘sh qaytdi.";
    return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ feedback }) };
  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: "Server xatosi: " + error.message }) };
  }
};