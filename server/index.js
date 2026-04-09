const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");

const app = express();
const PORT = 3001;

app.use(cors()); // allow React frontend to call this server
app.use(express.json());

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";

// ── Health check ──────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "RUE server running", port: PORT });
});

// ── Generate Answer ───────────────────────────────────────────────
app.post("/api/answer", async (req, res) => {
  const { question, context, apiKey } = req.body;


  if (!apiKey) return res.status(400).json({ error: "API key missing" });
  if (!question) return res.status(400).json({ error: "Question missing" });

  const systemPrompt = `You are an expert teacher. Answer questions clearly using precise technical terms.
Do NOT oversimplify — use proper terminology because users will explore terms further.
Keep answers to 3–5 sentences maximum. Be direct and informative.
${context ? `This question comes up while exploring: "${context}".` : ""}`;

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: question },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(response.status).json({ error: err?.error?.message || "Groq API error" });
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content?.trim() || "";
    return res.json({ answer });

  } catch (err) {
    res.status(500).json({ error: err.message || "Server error" });
  }
});

// ── Extract Concepts ──────────────────────────────────────────────
app.post("/api/concepts", async (req, res) => {
  const { answer, topic, apiKey } = req.body;

  if (!apiKey) return res.status(400).json({ error: "API key missing" });
  if (!answer) return res.status(400).json({ error: "Answer missing" });

  const systemPrompt = `You are a concept extraction engine for a recursive learning system.

Given an explanation, identify 4–6 key terms that:
1. Are technically meaningful (NOT filler words: "is","the","can","a","provides","using","that","this")
2. A learner might NOT fully understand
3. Are CENTRAL to understanding the explanation
4. Have real conceptual depth worth exploring further

Return ONLY a raw JSON array of strings. No markdown, no code fences, no explanation whatsoever.
Correct output example: ["gradient descent","loss function","backpropagation","weight matrix"]`;

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Topic: ${topic}\nExplanation: ${answer}` },
        ],
        temperature: 0.3,
        max_tokens: 150,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(response.status).json({ error: err?.error?.message || "Groq API error" });
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content?.trim() || "[]";

    let concepts = [];
    try {
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      concepts = Array.isArray(parsed) ? parsed.slice(0, 6) : [];
    } catch {
      const matches = raw.match(/"([^"]{3,40})"/g);
      concepts = matches ? matches.map(m => m.replace(/"/g, "")).slice(0, 6) : [];
    }

    res.json({ concepts });

  } catch (err) {
    res.status(500).json({ error: err.message || "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`\n🔍 RUE Server running at http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health\n`);
});
