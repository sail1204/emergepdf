import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL;

export async function POST(req: NextRequest) {
  if (!BACKEND_URL) {
    return NextResponse.json({ error: "Processing service not configured." }, { status: 503 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${BACKEND_URL}/pdf-to-word`, {
      method: "POST",
      headers: { "content-type": req.headers.get("content-type") ?? "" },
      body: req.body,
      // @ts-expect-error — duplex required for streaming body in Node.js fetch
      duplex: "half",
    });
  } catch {
    return NextResponse.json({ error: "Could not reach processing service." }, { status: 502 });
  }

  if (!upstream.ok) {
    let detail = "Conversion failed.";
    try {
      const json = await upstream.json();
      if (typeof json.detail === "string") detail = json.detail;
      else if (Array.isArray(json.detail) && json.detail.length > 0)
        detail = json.detail.map((e: { msg?: string }) => e.msg ?? "Validation error").join("; ");
    } catch { /* ignore */ }
    console.error(`[pdf-to-word] upstream ${upstream.status}: ${detail}`);
    return NextResponse.json({ error: detail }, { status: upstream.status });
  }

  return new NextResponse(upstream.body, {
    status: 200,
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "content-disposition": upstream.headers.get("content-disposition") ?? 'attachment; filename="converted.docx"',
    },
  });
}

export const runtime = "nodejs";
export const maxDuration = 60;
