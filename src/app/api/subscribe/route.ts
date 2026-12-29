import { allowRequest } from "@/lib/rate-limit";
import { subscribeEmail } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (!(await allowRequest("subscribe:global", 40, 10 * 60 * 1000))) {
      return Response.json({ error: "Please wait a few minutes and try again." }, { status: 429 });
    }
    const body = (await request.json()) as { email?: string; source?: string };
    await subscribeEmail(String(body.email ?? ""), String(body.source ?? "site"));
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that email.";
    return Response.json({ error: message }, { status: 400 });
  }
}
