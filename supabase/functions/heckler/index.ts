// Heckler edge function: builds a comedian reply from a persona and the best-rated past replies,
// calls the model, and stores the result. The model key lives in Supabase secrets, never in the site.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MODEL = Deno.env.get("HECKLER_MODEL") ?? "";
const BASE_URL = Deno.env.get("HECKLER_API_BASE") ?? "https://api.openai.com/v1";
const API_KEY = Deno.env.get("HECKLER_API_KEY") ?? "";

const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

// TODO before launch: add a real output filter (slurs, threats, real private people) between the model and the reader.

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("POST only", { status: 405, headers: cors });
  if (!MODEL || !API_KEY) return new Response("server not configured", { status: 500, headers: cors });

  const { persona_id, prompt } = await req.json().catch(() => ({}));
  if (typeof prompt !== "string" || prompt.trim().length === 0 || prompt.length > 500) {
    return new Response("prompt must be 1-500 characters", { status: 400, headers: cors });
  }

  const { data: persona } = await db.from("heck_personas").select("*").eq("id", persona_id).maybeSingle();
  if (!persona) return new Response("unknown persona", { status: 404, headers: cors });

  // Teach by example: the best-rated replies from this persona go into the prompt.
  const { data: best } = await db
    .from("heck_replies").select("prompt, reply").eq("persona_id", persona.id)
    .order("rating", { ascending: false }).limit(5);
  const examples = (best ?? []).map((b) => `Heckle: ${b.prompt}\nReply: ${b.reply}`).join("\n\n");

  const system = `You are ${persona.name}, a stand-up comedian. Style: ${persona.style}
Keep it to two or three sentences. Never target protected traits, real private people, or anyone's appearance or health.
${examples ? "Examples of replies people liked:\n" + examples : ""}`;

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "system", content: system }, { role: "user", content: prompt }],
      max_tokens: 200,
    }),
  });
  if (!res.ok) return new Response("model error", { status: 502, headers: cors });
  const out = await res.json();
  const reply: string = (out.choices?.[0]?.message?.content ?? "").trim();
  if (!reply) {
    return new Response("the comedian is taking the night off", { status: 422, headers: cors });
  }

  const { data: saved } = await db.from("heck_replies")
    .insert({ persona_id: persona.id, prompt, reply }).select("id").single();

  return Response.json({ id: saved?.id, reply }, { headers: cors });
});
