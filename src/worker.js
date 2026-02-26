import { ChatHistory } from "./chatHistory.js";
export { ChatHistory };

const SYSTEM_PROMPT = `You are a helpful AI assistant that specializes in reviewing and explaining code. 
When given code, provide clear and concise feedback on bugs, improvements, and best practices.
Keep responses brief and practical.`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle CORS
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // Transcribe audio via Whisper
    if (request.method === "POST" && url.pathname === "/transcribe") {
      try {
        const formData = await request.formData();
        const audioFile = formData.get("audio");
        const arrayBuffer = await audioFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);

        const response = await env.AI.run("@cf/openai/whisper", {
          audio: [...uint8Array],
        });

        return new Response(JSON.stringify({ text: response.text }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Chat endpoint
    if (request.method === "POST" && url.pathname === "/chat") {
      try {
        const { message, sessionId } = await request.json();

        // Get Durable Object for this session
        const id = env.CHAT_HISTORY.idFromName(sessionId);
        const stub = env.CHAT_HISTORY.get(id);

        // Save user message
        await stub.fetch("https://do/add", {
          method: "POST",
          body: JSON.stringify({ role: "user", content: message }),
        });

        // Get full history
        const historyRes = await stub.fetch("https://do/get");
        const history = await historyRes.json();

        // Call Llama 3.3
        const aiResponse = await env.AI.run(
          "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
          {
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              ...history,
            ],
          }
        );

        const reply = aiResponse.response;

        // Save assistant reply
        await stub.fetch("https://do/add", {
          method: "POST",
          body: JSON.stringify({ role: "assistant", content: reply }),
        });

        return new Response(JSON.stringify({ reply }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Clear history
    if (request.method === "DELETE" && url.pathname === "/clear") {
      try {
        const { sessionId } = await request.json();
        const id = env.CHAT_HISTORY.idFromName(sessionId);
        const stub = env.CHAT_HISTORY.get(id);
        await stub.fetch("https://do/clear", { method: "DELETE" });
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    return new Response("not found", { status: 404 });
  },
};