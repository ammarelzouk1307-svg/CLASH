const MODEL = "llama-3.3-70b-versatile";
const APP_URL = "https://ammarelzouk1307-svg.github.io/CLASH/";

const cors = {
  "Access-Control-Allow-Origin": APP_URL.slice(0, -1),
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Opening the Worker URL in a browser should take the user to the app.
    if (url.pathname === "/" && request.method === "GET") {
      return Response.redirect(APP_URL, 302);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (url.pathname !== "/chat") {
      return new Response(JSON.stringify({ error: "Not found. Open the CLASH app or use POST /chat." }), {
        status: 404,
        headers: cors
      });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "The chat endpoint accepts POST requests only." }), {
        status: 405,
        headers: { ...cors, "Allow": "POST, OPTIONS" }
      });
    }

    if (!env.GROQ_API_KEY) {
      return new Response(JSON.stringify({ error: "Missing GROQ_API_KEY secret in Worker settings." }), {
        status: 500,
        headers: cors
      });
    }

    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return new Response(JSON.stringify({ error: "Messages are required." }), {
          status: 400,
          headers: cors
        });
      }

      const messages = body.messages.slice(-24).map(m => ({
        role: ["user", "assistant"].includes(m.role) ? m.role : "user",
        content: String(m.content || "").slice(0, 12000)
      }));

      const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: MODEL,
          messages,
          temperature: 0.7,
          max_tokens: 1800
        })
      });

      const data = await upstream.json();
      if (!upstream.ok) {
        return new Response(JSON.stringify({
          error: data?.error?.message || "Groq request failed.",
          status: upstream.status
        }), {
          status: 502,
          headers: cors
        });
      }

      return new Response(JSON.stringify({
        reply: data.choices?.[0]?.message?.content || "لم يصل رد من النموذج."
      }), {
        headers: cors
      });
    } catch (err) {
      return new Response(JSON.stringify({
        error: "Worker error: " + (err?.message || "Unknown error")
      }), {
        status: 500,
        headers: cors
      });
    }
  }
};
