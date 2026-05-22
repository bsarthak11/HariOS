import { HariEvent } from "../types/event";
import { getSummaryForDate, insertSummary } from "../db/database";

// NOTE: In a real app, this key should be in an environment variable or secure storage.
// For the prototype, we will look for it in a config or ask the user.
const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

export async function generateDailySummary(events: HariEvent[]): Promise<string> {
  const today = new Date().toISOString().split("T")[0];

  // Check if we already have a summary for today to avoid redundant API calls
  const existing = getSummaryForDate(today);
  if (existing) {
    return existing;
  }

  if (events.length === 0) {
    return "No events recorded today.";
  }

  if (!OPENAI_API_KEY) {
    return "AI Summary: Please provide an OpenAI API key to enable summaries.";
  }

  const eventDescriptions = events
    .map(e => `- [${e.type}] ${e.content}`)
    .join("\n");

  const prompt = `
Summarize this day calmly and factually in 1-2 sentences. Avoid emotional overreach.

Events:
${eventDescriptions}
`;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a helpful assistant that summarizes daily events calmly." },
          { role: "user", content: prompt }
        ],
        max_tokens: 100
      })
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("OpenAI API Error:", data);
      return `AI Summary Error: ${data.error?.message || "Unknown API error"}`;
    }

    if (!data.choices || !data.choices[0]) {
      return "AI Summary: API returned no choices.";
    }
    const summary = data.choices[0].message?.content?.trim() || "Could not generate summary.";

    insertSummary(today, summary);
    return summary;
  } catch (error: any) {
    console.error("AI Summary catch:", error);
    return `AI Summary error: ${error.message || "Unknown error"}`;
  }
}
