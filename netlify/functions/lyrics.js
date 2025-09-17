/**
 * Serverless-funktio Netlifyssä
 * Luo laulun sanoja OpenAI API:n avulla ja palauttaa JSON-vastauksen.
 */

import OpenAI from "openai";

// OpenAI-asiakas (API-avain luetaan Netlifyn ympäristömuuttujasta)
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function handler(event) {
  try {
    // Pyyntö (frontendista tulee { prompt, language })
    const { prompt, language } = JSON.parse(event.body || "{}");

    if (!prompt || !prompt.trim()) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Prompt is empty" }),
      };
    }

    // Systeemiviesti kielen mukaan
    const systemMessage =
      language === "Finnish" ? "Kirjoita suomenkielinen laululyriikka."
      : language === "Spanish" ? "Escribe una letra de canción en español."
      : language === "French"  ? "Écris des paroles de chanson en français."
      : language === "German"  ? "Schreibe einen deutschsprachigen Songtext."
      : "Write an English song lyric.";

    // OpenAI API -kutsu
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini", // vaihtoehto: "gpt-4o"
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: `Theme / idea: ${prompt}` },
      ],
      max_tokens: 200,
      temperature: 0.8,
    });

    const lyrics = completion.choices[0]?.message?.content?.trim();

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lyrics }),
    };
  } catch (err) {
    console.error("OpenAI / Function error ➜", err.message || err);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Failed to generate lyrics" }),
    };
  }
}
