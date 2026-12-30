// Sends files to the PDF service. They go straight to the Python service,
// because Vercel rejects request bodies over about 4.5 MB. The /api/* proxy
// remains as a fallback for small files.

const SERVICE_URL = process.env.NEXT_PUBLIC_PROCESSOR_URL;
const PROXY_LIMIT_BYTES = 4 * 1024 * 1024;

export type ProcessorTool = 'split' | 'merge' | 'compress' | 'pdf-to-word';

// The free service sleeps when idle, so wake it before someone needs it.
export function wakeProcessor() {
  if (SERVICE_URL) fetch(`${SERVICE_URL}/health`, { mode: 'no-cors' }).catch(() => {});
}

function bodySize(body: FormData) {
  let total = 0;
  body.forEach((value) => { if (value instanceof Blob) total += value.size; });
  return total;
}

export async function postToProcessor(tool: ProcessorTool, body: FormData): Promise<Response> {
  if (SERVICE_URL) {
    try {
      const res = await fetch(`${SERVICE_URL}/${tool}`, { method: 'POST', body });
      if (res.ok) return res;
      // The service reports errors as `detail`; the tools read `error`.
      const json = await res.json().catch(() => null);
      const error = typeof json?.detail === 'string' ? json.detail : undefined;
      return Response.json({ error }, { status: res.status });
    } catch (cause) {
      if (bodySize(body) > PROXY_LIMIT_BYTES) throw cause;
    }
  }
  return fetch(`/api/${tool}`, { method: 'POST', body });
}
