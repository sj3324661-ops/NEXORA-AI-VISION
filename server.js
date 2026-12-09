
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "1mb" }));

app.use(express.static(__dirname));

app.get("/api/status", (req, res) => {
  res.json({
    app: "NEXORA AI VISION",
    status: "Backend Running"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const question = req.body.question;

    if (!question || typeof question !== "string") {
      return res.status(400).json({
        error: "Please enter a question"
      });
    }

    if (question.length > 3000) {
      return res.status(400).json({
        error: "Question is too long"
      });
    }

    const key = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL;

    if (!key || !model) {
      return res.status(503).json({
        error: "AI configuration is pending"
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: "You are NEXORA AI VISION. Reply in Hindi or English according to the user's language. Be helpful and clear.\n\nUser: " + question
            }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", response.status);
      return res.status(502).json({
        error: "AI service could not answer right now"
      });
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "No answer received.";

    res.json({ answer });

  } catch (error) {
    console.error("Server error:", error.message);
    res.status(500).json({
      error: "Something went wrong"
    });
  }
});

const PORT = process.env.PORT || 10000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("NEXORA AI VISION running on port " + PORT);
});
  
