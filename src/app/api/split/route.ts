import { NextRequest, NextResponse } from "next/server";

const RAILWAY_URL = process.env.RAILWAY_API_URL;

export async function POST(req: NextRequest) {
  if (!RAILWAY_URL) {
    return NextResponse.json({ error: "Processing service not configured." }, { status: 503 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${RAILWAY_URL}/split`, {
      method: "POST",
      headers: {
        "content-type": req.headers.get("content-type") ?? "",
      },
      body: req.body,
      // @ts-expect-error — duplex required for streaming request body in Node.js fetch
      duplex: "half",
    });
  } catch {
    return NextResponse.json({ error: "Could not reach processing service." }, { status: 502 });
  }

  if (!upstream.ok) {
    let detail = "Processing failed.";
    try {
      const json = await upstream.json();
      if (typeof json.detail === "string") {
        detail = json.detail;
      } else if (Array.isArray(json.detail) && json.detail.length > 0) {
        // FastAPI 422 validation errors: detail is an array of {msg, loc, type}
        detail = json.detail.map((e: { msg?: string }) => e.msg ?? "Validation error").join("; ");
      }
    } catch { /* ignore — body is not JSON */ }
    console.error(`[split] upstream ${upstream.status}: ${detail}`);
    return NextResponse.json({ error: detail }, { status: upstream.status });
  }

  return new NextResponse(upstream.body, {
    status: 200,
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "application/zip",
      "content-disposition":
        upstream.headers.get("content-disposition") ?? 'attachment; filename="split.zip"',
    },
  });
}

export const runtime = "nodejs";
export const maxDuration = 60;
