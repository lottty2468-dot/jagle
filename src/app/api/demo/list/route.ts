import { NextRequest } from "next/server";
import { listDemo } from "@/lib/demo-store";

export async function GET(_req: NextRequest) {
  const items = listDemo();
  return new Response(JSON.stringify(items), { headers: { "content-type": "application/json" } });
}

