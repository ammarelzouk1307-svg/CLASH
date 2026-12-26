const MODEL = "llama-3.3-70b-versatile";
const cors = {
  "Access-Control-Allow-Origin": "https://ammarelzouk1307-svg.github.io",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname !== "/chat" || request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Use POST /chat" }), { status: 404, headers: cors });
    }
    if (!env.GROQ_API_KEY) {
      return new Response(JSON.stringify({ error: "Missing GROQ_API_KEY secret in Worker settings." }), { status: 500, headers: cors });
    }
    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return new Response(JSON.stringify({ error: "Messages are required." }), { status: 400, headers: cors });
      }
      const messages = body.messages.slice(-24).map(m => ({
        role: ["user", "assistant"].includes(m.role) ? m.role : "user",
        content: String(m.content || "").slice(0, 12000)
      }));
      const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${env.GROQ_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: MODEL, messages, temperature: 0.7, max_tokens: 1800 })
      });
      const data = await upstream.json();
      if (!upstream.ok) {
        return new Response(JSON.stringify({ error: data?.error?.message || "Groq request failed.", status: upstream.status }), { status: 502, headers: cors });
      }
      return new Response(JSON.stringify({ reply: data.choices?.[0]?.message?.content || "لم يصل رد من النموذج." }), { headers: cors });
    } catch (err) {
      return new Response(JSON.stringify({ error: "Worker error: " + (err?.message || "Unknown error") }), { status: 500, headers: cors });
    }
  }
};