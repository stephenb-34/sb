import { guide } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  return new Response(guide(), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
