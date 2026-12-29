import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-5";
const ROOT = join(process.cwd(), "public");
const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".ico": "image/x-icon"
};

function send(res, status, data, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "X-Content-Type-Options": "nosniff" });
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
}
async function bodyJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 12_000_000) throw new Error("Request too large.");
  }
  return JSON.parse(raw || "{}");
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (req.method === "POST" && url.pathname === "/api/chat") {
    if (!API_KEY) return send(res, 503, { error: "Add OPENAI_API_KEY to your environment, then restart SANDESH AI." });
    try {
      const data = await bodyJson(req);
      const messages = Array.isArray(data.messages) ? data.messages.slice(-24) : [];
      if (!messages.length) return send(res, 400, { error: "Write a message first." });

      const input = messages.map((m) => {
        const content = [{ type: "input_text", text: String(m.text || "").slice(0, 12000) }];
        if (m.image && typeof m.image === "string" && /^data:image\/(png|jpeg|webp|gif);base64,/.test(m.image)) {
          content.push({ type: "input_image", image_url: m.image });
        }
        return { role: m.role === "assistant" ? "assistant" : "user", content };
      });

      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Authorization": `Bearer ${API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: ["gpt-5", "gpt-5-mini"].includes(data.model) ? data.model : MODEL,
          instructions: ["You are SANDESH AI, a highly capable, thoughtful, creative and clear assistant. Be accurate, explain uncertainty, reason carefully, and adapt explanations to the user's level. Do not claim to have used tools or accessed the web unless that actually happened. Keep responses safe and age-appropriate.", `Response style: ${({balanced:"Use a helpful balanced level of detail.",concise:"Be concise and direct.",detailed:"Give thorough explanations with useful examples.",creative:"Be imaginative while staying accurate.",step:"Explain in clear numbered steps when appropriate."})[data.style] || "Use a helpful balanced level of detail."}`, data.language && data.language !== "auto" ? `Reply in ${data.language}.` : "", typeof data.instructions === "string" ? `User preferences: ${data.instructions.slice(0,1500)}` : ""].filter(Boolean).join("\n\n"),
          input,
          max_output_tokens: 1800
        })
      });
      const result = await response.json();
      if (!response.ok) return send(res, response.status, { error: result.error?.message || "The AI provider returned an error." });
      const answer = (result.output || [])
        .flatMap(item => item.content || [])
        .filter(part => part.type === "output_text")
        .map(part => part.text)
        .join("\n");
      return send(res, 200, { answer: answer || "I couldn't generate a response. Please try again." });
    } catch (error) {
      return send(res, 500, { error: error.message || "Something went wrong." });
    }
  }

  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "Method not allowed." });
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const safePath = normalize(requested).replace(/^(\.\.[/\\])+/, "").replace(/^[/\\]+/, "");
  try {
    const file = await readFile(join(ROOT, safePath));
    send(res, 200, file, MIME[extname(safePath)] || "application/octet-stream");
  } catch {
    send(res, 404, "Not found", "text/plain; charset=utf-8");
  }
});
server.listen(PORT, () => console.log(`SANDESH AI is running at http://localhost:${PORT}`));