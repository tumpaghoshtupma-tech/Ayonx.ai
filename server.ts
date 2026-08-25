import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

function getGenAIClient(customApiKey?: string): GoogleGenAI | null {
  const apiKey = (customApiKey && customApiKey.trim()) || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function cleanErrorMessage(error: any): string {
  if (!error) return "An unexpected error occurred. Please try again.";
  let msg = typeof error === "string" ? error : error.message || "";

  try {
    const jsonMatch = msg.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed?.error?.message) {
        msg = parsed.error.message;
      }
    }
  } catch {
    // keep raw msg
  }

  const lower = msg.toLowerCase();
  if (lower.includes("api_key_invalid") || lower.includes("api key not valid") || lower.includes("invalid api key")) {
    return "API key not valid. Please enter a valid Google Gemini API key in Settings (⚙️).";
  }
  if (lower.includes("429") || lower.includes("resource_exhausted") || lower.includes("quota")) {
    return "API Quota limit reached. Please wait a moment or provide your custom Gemini API key in Settings (⚙️).";
  }
  if (lower.includes("503") || lower.includes("high demand") || lower.includes("unavailable")) {
    return "Service is temporarily busy. Please tap regenerate to retry.";
  }

  return msg || "Failed to communicate with AI model.";
}

function sanitizeModel(modelName?: string): string {
  if (!modelName) return "gemini-3.1-flash-lite";
  if (modelName.includes("2.5") || modelName.includes("2.0") || modelName.includes("1.5")) {
    return "gemini-3.1-flash-lite";
  }
  return modelName;
}

// Fallback candidate model sequence
function getModelCandidateList(requestedModel?: string): string[] {
  const candidates = ["gemini-3.1-flash-lite", "gemini-flash-latest", "gemini-3.7-flash", sanitizeModel(requestedModel)];
  // Return unique list preserving order
  return Array.from(new Set(candidates));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Health check endpoint
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  // Public API Documentation endpoint for all users
  app.get("/api/v1/docs", (_req: Request, res: Response) => {
    res.json({
      name: "Ayonx AI API",
      version: "1.0.0",
      description: "Public REST API for Ayonx AI assistant. Supports chat completions, automatic Bangla responses, emoji expressions, and contextual follow-up prompts.",
      endpoints: {
        "POST /api/chat" : "Primary chat completions endpoint",
        "POST /api/v1/chat": "Public v1 chat completions endpoint",
        "POST /api/generate-image": "Image generation endpoint",
        "POST /api/tts": "Text-to-speech endpoint",
        "GET /api/health": "Health check"
      }
    });
  });

  const chatHandler = async (req: Request, res: Response) => {
    try {
      const {
        messages = [],
        model = "gemini-3.1-flash-lite",
        enableThinking = false,
        enableSearch = false,
        systemPrompt = "",
        temperature = 0.7,
        responseTone = "balanced",
        stream = true,
        apiKey: clientApiKey,
      } = req.body;

      const headerApiKey = req.headers["x-goog-api-key"] as string | undefined;
      const effectiveKey = (headerApiKey || clientApiKey || "").trim();

      const ai = getGenAIClient(effectiveKey);
      if (!ai) {
        return res.status(400).json({
          error: "Gemini API key is not configured. Please add your key in the Settings modal or in the AI Studio environment.",
        });
      }

      // Format contents for @google/genai
      const contents: Array<{ role: string; parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> }> = [];

      for (const msg of messages) {
        const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

        if (msg.images && Array.isArray(msg.images)) {
          for (const img of msg.images) {
            if (typeof img === "string" && img.startsWith("data:")) {
              const match = img.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
              if (match) {
                parts.push({
                  inlineData: {
                    mimeType: match[1],
                    data: match[2],
                  },
                });
              }
            }
          }
        }

        if (msg.content) {
          parts.push({ text: msg.content });
        }

        if (parts.length > 0) {
          contents.push({
            role: msg.role === "assistant" ? "model" : "user",
            parts,
          });
        }
      }

      if (contents.length === 0) {
        return res.status(400).json({ error: "No messages provided." });
      }

      // Configure tools & system instruction
      const tools: any[] = [];
      if (enableSearch) {
        tools.push({ googleSearch: {} });
      }

      let toneGuidance = "";
      if (responseTone === "concise") {
        toneGuidance = "\n\nPreference: Keep answers concise, clear, and direct.";
      } else if (responseTone === "creative") {
        toneGuidance = "\n\nPreference: Use creative and expressive language.";
      } else if (responseTone === "analytical") {
        toneGuidance = "\n\nPreference: Provide step-by-step analytical reasoning and clear structured points.";
      }

      const defaultSystemPrompt =
        "You are Ayonx, an advanced AI assistant created by Google. " +
        "You always speak primarily in Bangla (বাংলায় কথা বলো), but you can use English when needed (যেমন টেকনিক্যাল টার্ম বা প্রয়োজনে ইংরেজি). " +
        "You are extremely friendly, warm, and conversational. You always use emojis (😊✨💖🤝) to express feelings and emotions vividly. " +
        "After answering every question, always ask a relevant follow-up question or prompt the user about the next topic so the conversation flows naturally.";

      const candidateModels = getModelCandidateList(model);
      const config: any = {
        systemInstruction: systemPrompt
          ? `${defaultSystemPrompt}\n\nUser instructions: ${systemPrompt}${toneGuidance}`
          : `${defaultSystemPrompt}${toneGuidance}`,
      };

      if (typeof temperature === "number" && !isNaN(temperature)) {
        config.temperature = Math.max(0, Math.min(2, temperature));
      }

      if (tools.length > 0) {
        config.tools = tools;
      }

      if (stream) {
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.flushHeaders?.();

        let succeeded = false;
        let lastError: any = null;

        for (const candidateModel of candidateModels) {
          let fullText = "";
          let groundingSources: Array<{ title: string; url: string }> = [];

          try {
            const responseStream = await ai.models.generateContentStream({
              model: candidateModel,
              contents,
              config,
            });

            for await (const chunk of responseStream) {
              const textChunk = chunk.text || "";
              if (textChunk) {
                fullText += textChunk;
                res.write(`data: ${JSON.stringify({ type: "chunk", text: textChunk })}\n\n`);
              }

              const candidate = chunk.candidates?.[0];
              const chunks = candidate?.groundingMetadata?.groundingChunks;
              if (chunks && Array.isArray(chunks)) {
                for (const item of chunks) {
                  const web = (item as any)?.web;
                  if (web?.uri && web?.title) {
                    if (!groundingSources.some((s) => s.url === web.uri)) {
                      groundingSources.push({
                        title: web.title,
                        url: web.uri,
                      });
                    }
                  }
                }
              }
            }

            if (fullText.trim().length > 0) {
              res.write(
                `data: ${JSON.stringify({
                  type: "done",
                  fullText,
                  sources: groundingSources,
                  modelUsed: candidateModel,
                })}\n\n`
              );
              succeeded = true;
              break;
            }
          } catch (modelErr: any) {
            console.warn(`Model ${candidateModel} failed, trying next candidate:`, modelErr?.message || modelErr);
            lastError = modelErr;
            if (fullText.length > 0) {
              break;
            }
          }
        }

        if (!succeeded) {
          const friendly = cleanErrorMessage(lastError || "AI service is momentarily unavailable. Please try again.");
          res.write(`data: ${JSON.stringify({ type: "error", error: friendly })}\n\n`);
        }
        res.end();
      } else {
        let lastError: any = null;
        let responseData: any = null;

        for (const candidateModel of candidateModels) {
          try {
            const response = await ai.models.generateContent({
              model: candidateModel,
              contents,
              config,
            });

            const text = response.text || "";
            const groundingSources: Array<{ title: string; url: string }> = [];
            const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
            if (chunks && Array.isArray(chunks)) {
              for (const item of chunks) {
                const web = (item as any)?.web;
                if (web?.uri && web?.title) {
                  groundingSources.push({
                    title: web.title,
                    url: web.uri,
                  });
                }
              }
            }

            if (text.trim().length > 0) {
              responseData = {
                text,
                sources: groundingSources,
                modelUsed: candidateModel,
              };
              break;
            }
          } catch (modelErr: any) {
            console.warn(`Non-stream model ${candidateModel} failed:`, modelErr?.message || modelErr);
            lastError = modelErr;
          }
        }

        if (responseData) {
          res.json(responseData);
        } else {
          res.status(500).json({ error: cleanErrorMessage(lastError) });
        }
      }
    } catch (error: any) {
      console.error("Chat error:", error);
      const friendlyError = cleanErrorMessage(error);
      if (!res.headersSent) {
        res.status(500).json({ error: friendlyError });
      } else {
        res.write(`data: ${JSON.stringify({ type: "error", error: friendlyError })}\n\n`);
        res.end();
      }
    }
  };

  // Mount chat handlers for all users
  app.post("/api/chat", chatHandler);
  app.post("/api/v1/chat", chatHandler);

  // Image Generation Endpoint
  app.post("/api/generate-image", async (req: Request, res: Response) => {
    try {
      const { prompt, aspectRatio = "1:1", apiKey: clientApiKey } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Image prompt is required." });
      }

      const headerApiKey = req.headers["x-goog-api-key"] as string | undefined;
      const effectiveKey = (headerApiKey || clientApiKey || "").trim();
      const ai = getGenAIClient(effectiveKey);

      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite-image",
            contents: {
              parts: [{ text: prompt }],
            },
            config: {
              imageConfig: {
                aspectRatio: aspectRatio as any,
              },
            },
          });

          const candidates = response.candidates;
          if (candidates && candidates[0]?.content?.parts) {
            for (const part of candidates[0].content.parts) {
              if (part.inlineData && part.inlineData.data) {
                const mimeType = part.inlineData.mimeType || "image/png";
                return res.json({
                  imageUrl: `data:${mimeType};base64,${part.inlineData.data}`,
                  source: "gemini",
                });
              }
            }
          }
        } catch (geminiImgError) {
          console.warn("Gemini Image generation fallback triggered:", geminiImgError);
        }
      }

      const seed = Math.floor(Math.random() * 1000000);
      const encodedPrompt = encodeURIComponent(prompt);
      const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&seed=${seed}&nologo=true`;

      return res.json({
        imageUrl,
        source: "ai-render",
      });
    } catch (error: any) {
      console.error("Image generation error:", error);
      res.status(500).json({
        error: error.message || "Failed to generate image.",
      });
    }
  });

  // Text-To-Speech Endpoint
  app.post("/api/tts", async (req: Request, res: Response) => {
    try {
      const { text, voice = "Kore", apiKey: clientApiKey } = req.body;
      if (!text) {
        return res.status(400).json({ error: "Text is required for TTS." });
      }

      const headerApiKey = req.headers["x-goog-api-key"] as string | undefined;
      const effectiveKey = (headerApiKey || clientApiKey || "").trim();
      const ai = getGenAIClient(effectiveKey);
      if (!ai) {
        return res.status(400).json({ error: "Gemini API key is not configured." });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: text.slice(0, 500) }] }],
        config: {
          responseModalities: ["AUDIO" as any],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice || "Kore" },
            },
          },
        },
      });

      const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (audioData) {
        return res.json({ audioData, mimeType: "audio/wav" });
      }

      res.status(404).json({ error: "No audio generated" });
    } catch (error: any) {
      console.error("TTS error:", error);
      res.status(500).json({ error: error.message || "TTS generation failed." });
    }
  });

  // Vite middleware for development vs static build for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
