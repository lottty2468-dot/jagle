import { NextRequest } from "next/server";
import { getDemo, removeDemo } from "@/lib/demo-store";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const item = getDemo(id);
  if (!item) return new Response("Not Found", { status: 404 });
  return new Response(JSON.stringify(item), { headers: { "content-type": "application/json" } });
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const ok = removeDemo(id);
  if (!ok) return new Response(JSON.stringify({ ok: false, error: "not found" }), { status: 404 });
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
}
