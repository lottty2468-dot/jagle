import { NextRequest } from "next/server";
import { createSupabaseServer } from "@/lib/supabase";

const BUCKET = "images";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const files = form.getAll("files").filter((v): v is File => v instanceof File);
    if (!files.length) {
      return new Response(JSON.stringify({ error: "no files" }), { status: 400 });
    }

    const supabase = createSupabaseServer();

    const results: string[] = [];
    for (const file of files) {
      const ab = await file.arrayBuffer();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(path, ab, { contentType: file.type || "application/octet-stream", upsert: false });
      if (upErr) {
        return new Response(JSON.stringify({ error: upErr.message }), { status: 500 });
      }
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      results.push(data.publicUrl);
    }

    return new Response(JSON.stringify({ urls: results }), {
      headers: { "content-type": "application/json" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || "upload failed" }), { status: 500 });
  }
}
