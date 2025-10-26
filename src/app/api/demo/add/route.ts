import { addDemo } from "@/lib/demo-store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, category, visitDate, location, score, html } = body ?? {};
    if (!title || !category) {
      return new Response(JSON.stringify({ error: "title, category는 필수" }), { status: 400 });
    }
    const item = addDemo({ title, category, visitDate, location, score, html });
    return new Response(JSON.stringify({ id: item.id }), {
      headers: { "content-type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "invalid payload" }), { status: 400 });
  }
}

