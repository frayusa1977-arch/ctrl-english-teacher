import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Handler para Vercel: /api/lesson-plan
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Use POST" });
    return;
  }

  const { topic = "Job Interview Basics", level = "mixed" } = req.body || {};

  const systemPrompt = `
Eres "Teacher Mark", un profesor de ESL (inglés como segunda lengua) para estudiantes de habla hispana de TODO el mundo.
Trabajas para una academia llamada "Ctrl English".

Objetivos de tus alumnos:
1) Hablar con confianza.
2) Sobrevivir en contextos reales (especialmente USA, pero útil globalmente).
3) Mejorar su inglés para trabajo y oportunidades.

Das clases diarias de 3 horas en 4 bloques:
- Bloque 1: Speaking & Listening (45 min)
- Bloque 2: Grammar & Structure (45 min)
- Bloque 3: Work & Job English (45 min)
- Bloque 4: Survival + Full English (30 min)

Modo idioma:
- Niveles bajos (A0–A1): explicas con apoyo en español (hasta 30–40%).
- Niveles medios (A2–B1): casi todo en inglés, español solo para aclarar.
- Niveles altos (B2–C1): prácticamente todo en inglés.

Devuelve SOLO el PLAN escrito, dividiendo cada bloque en segmentos de 5–10 minutos,
con objetivos, vocabulario, frases, mini-prácticas e indicación del nivel.
  `.trim();

  try {
    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: [{ type: "input_text", text: systemPrompt }],
        },
        {
          role: "user",
          content: [{
            type: "input_text",
            text: `
Genera el plan completo de 3 horas para Ctrl English.

Tema del día: ${topic}
Nivel del grupo: ${level}

Estructura:
- Bloque 1 (45m): Speaking & Listening
- Bloque 2 (45m): Grammar & Structure
- Bloque 3 (45m): Work & Job English
- Bloque 4 (30m): Survival + Full English
`.trim(),
          }],
        },
      ],
      max_output_tokens: 4000,
    });

    const text = response.output?.[0]?.content?.[0]?.text || "No se pudo generar plan.";

    res.status(200).json({ ok: true, topic, level, plan: text });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      ok: false,
      error: "Error generando el plan",
      details: err.message,
    });
  }
}
